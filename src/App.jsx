import { useCallback, useEffect, useMemo, useState } from 'react';
import { App as AntApp, Button, Layout, Typography } from 'antd';
import { MenuOutlined, MessageOutlined, PlusOutlined } from '@ant-design/icons';
import {
  archiveConversation,
  createChatMessage,
  deleteConversation,
  getConversation,
  getConversations,
  pinConversation,
} from './api/chatApi';
import ChatInput from './components/ChatInput';
import ChatWindow from './components/ChatWindow';
import ConversationSidebar from './components/ConversationSidebar';
import './App.css';

const { Header, Sider, Content } = Layout;

const welcomeMessage = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hi, I am your AI assistant. Ask me anything and I will keep the conversation saved for later.',
  createdAt: new Date().toISOString(),
};

function AppContent() {
  const { message: toast, modal } = AntApp.useApp();
  const [messages, setMessages] = useState([welcomeMessage]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [conversationView, setConversationView] = useState('active');

  const apiBaseUrl = useMemo(
    () => import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
    [],
  );

  const loadConversations = useCallback(async () => {
    try {
      const data = await getConversations(conversationView === 'archived');
      setConversations(data);
    } catch (error) {
      toast.error(error.message || 'Could not load conversations.');
    }
  }, [conversationView, toast]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const closeSidebar = () => setSidebarOpen(false);

  const resetChat = () => {
    setActiveConversationId(null);
    setMessages([welcomeMessage]);
  };

  const startNewConversation = () => {
    resetChat();
    closeSidebar();
  };

  const openConversation = async (conversationId) => {
    setHistoryLoading(true);
    try {
      const data = await getConversation(conversationId);
      setActiveConversationId(conversationId);
      setMessages(
        data.flatMap((chat) => [
          {
            id: String(chat.id) + '-user',
            role: 'user',
            content: chat.userMessage,
            createdAt: chat.createdAt,
          },
          {
            id: String(chat.id) + '-assistant',
            role: 'assistant',
            content: chat.aiResponse,
            createdAt: chat.createdAt,
          },
        ]),
      );
      closeSidebar();
    } catch (error) {
      toast.error(error.message || 'Could not load this conversation.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleViewChange = (view) => {
    setConversationView(view);
  };

  const handlePin = async (conversationId, pinned) => {
    try {
      const updated = await pinConversation(conversationId, pinned);
      setConversations((current) =>
        current
          .map((item) =>
            item.conversationId === conversationId
              ? { ...item, pinned: updated.pinned }
              : item,
          )
          .sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
            return new Date(b.updatedAt) - new Date(a.updatedAt);
          }),
      );
      toast.success(pinned ? 'Chat pinned' : 'Chat unpinned');
    } catch (error) {
      toast.error(error.message || 'Could not update pin status.');
      loadConversations();
    }
  };

  const handleArchive = async (conversationId, archived) => {
    try {
      await archiveConversation(conversationId, archived);
      setConversations((current) =>
        current.filter((item) => item.conversationId !== conversationId),
      );
      toast.success(archived ? 'Chat archived' : 'Chat restored');
      if (activeConversationId === conversationId) {
        resetChat();
      }
    } catch (error) {
      toast.error(error.message || 'Could not update archive status.');
      loadConversations();
    }
  };

  const handleDelete = (conversationId) => {
    modal.confirm({
      title: 'Delete this conversation?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await deleteConversation(conversationId);
          setConversations((current) =>
            current.filter((item) => item.conversationId !== conversationId),
          );
          if (activeConversationId === conversationId) {
            resetChat();
          }
          toast.success('Conversation deleted successfully');
        } catch (error) {
          toast.error(error.message || 'Could not delete conversation.');
          throw error;
        }
      },
    });
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const optimisticUserMessage = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current.filter((item) => item.id !== 'welcome'), optimisticUserMessage]);
    setLoading(true);

    try {
      const response = await createChatMessage({
        message: trimmed,
        conversationId: activeConversationId,
      });

      setActiveConversationId(response.conversationId);
      setMessages((current) => [
        ...current,
        {
          id: String(response.id) + '-assistant',
          role: 'assistant',
          content: response.aiResponse,
          createdAt: response.createdAt,
        },
      ]);
      if (conversationView === 'archived') {
        setConversationView('active');
      } else {
        loadConversations();
      }
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: 'error-' + Date.now(),
          role: 'assistant',
          content: error.message || 'Something went wrong while contacting the AI service.',
          createdAt: new Date().toISOString(),
          error: true,
        },
      ]);
      toast.error('The AI response failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout className="app-shell">
        <div
          className={'sidebar-backdrop' + (sidebarOpen ? ' visible' : '')}
          onClick={closeSidebar}
          aria-hidden="true"
        />

        <Sider
          width={300}
          trigger={null}
          className={'sidebar' + (sidebarOpen ? ' open' : '')}
        >
          <div className="sidebar-header">
            <div>
              <Typography.Text className="eyebrow">Nova Chat</Typography.Text>
              <Typography.Title level={3}>Conversations</Typography.Title>
            </div>
            <Button
              className="new-chat-sidebar"
              type="primary"
              shape="circle"
              icon={<PlusOutlined />}
              onClick={startNewConversation}
              aria-label="New chat"
            />
          </div>
          <div className="sidebar-body">
            <ConversationSidebar
              conversations={conversations}
              activeConversationId={activeConversationId}
              loading={historyLoading}
              view={conversationView}
              onViewChange={handleViewChange}
              onSelect={openConversation}
              onPin={handlePin}
              onArchive={handleArchive}
              onDelete={handleDelete}
            />
          </div>
        </Sider>

        <Layout className="main-layout">
          <Header className="topbar">
            <Button
              className="menu-button"
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open conversations"
            />
            <div className="brand-lockup">
              <span className="brand-icon"><MessageOutlined /></span>
              <div className="brand-text">
                <Typography.Title level={4}>Nova Chat</Typography.Title>
                <span className="brand-subtitle">Connected at {apiBaseUrl}</span>
              </div>
            </div>
            <div className="header-actions">
              <Button
                className="new-chat-button"
                type="primary"
                shape="circle"
                icon={<PlusOutlined />}
                onClick={startNewConversation}
                aria-label="New chat"
              />
            </div>
          </Header>

          <Content className="chat-content">
            <ChatWindow messages={messages} loading={loading} />
            <ChatInput loading={loading} onSend={sendMessage} />
          </Content>
        </Layout>
      </Layout>
  );
}

function App() {
  return (
    <AntApp>
      <AppContent />
    </AntApp>
  );
}

export default App;
