import { useCallback, useEffect, useMemo, useState } from 'react';
import { App as AntApp, Button, Layout, Typography } from 'antd';
import { MessageOutlined, PlusOutlined } from '@ant-design/icons';
import { createChatMessage, getConversation, getConversations } from './api/chatApi';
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

function App() {
  const { message: toast } = AntApp.useApp();
  const [messages, setMessages] = useState([welcomeMessage]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const apiBaseUrl = useMemo(
    () => import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
    [],
  );

  const loadConversations = useCallback(async () => {
    try {
      const data = await getConversations();
      setConversations(data);
    } catch (error) {
      toast.error(error.message || 'Could not load conversations.');
    }
  }, [toast]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const startNewConversation = () => {
    setActiveConversationId(null);
    setMessages([welcomeMessage]);
  };

  const openConversation = async (conversationId) => {
    setHistoryLoading(true);
    try {
      const data = await getConversation(conversationId);
      setActiveConversationId(conversationId);
      setMessages(
        data.flatMap((chat) => [
          {
            id: String(chat.id) + "-user",
            role: 'user',
            content: chat.userMessage,
            createdAt: chat.createdAt,
          },
          {
            id: String(chat.id) + "-assistant",
            role: 'assistant',
            content: chat.aiResponse,
            createdAt: chat.createdAt,
          },
        ]),
      );
    } catch (error) {
      toast.error(error.message || 'Could not load this conversation.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const optimisticUserMessage = {
      id: "user-" + Date.now(),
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
          id: String(response.id) + "-assistant",
          role: 'assistant',
          content: response.aiResponse,
          createdAt: response.createdAt,
        },
      ]);
      loadConversations();
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: "error-" + Date.now(),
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
    <AntApp>
      <Layout className="app-shell">
        <Sider width={300} breakpoint="lg" collapsedWidth="0" className="sidebar">
          <div className="sidebar-header">
            <div>
              <Typography.Text className="eyebrow">AI Chatbot</Typography.Text>
              <Typography.Title level={3}>Conversations</Typography.Title>
            </div>
            <Button type="primary" shape="circle" icon={<PlusOutlined />} onClick={startNewConversation} aria-label="New chat" />
          </div>
          <ConversationSidebar
            conversations={conversations}
            activeConversationId={activeConversationId}
            loading={historyLoading}
            onSelect={openConversation}
          />
        </Sider>

        <Layout className="main-layout">
          <Header className="topbar">
            <div className="brand-lockup">
              <span className="brand-icon"><MessageOutlined /></span>
              <div>
                <Typography.Title level={2}>AI Chatbot</Typography.Title>
                <Typography.Text>Spring Boot, PostgreSQL, and OpenAI connected at {apiBaseUrl}</Typography.Text>
              </div>
            </div>
          </Header>

          <Content className="chat-content">
            <ChatWindow messages={messages} loading={loading} />
            <ChatInput loading={loading} onSend={sendMessage} />
          </Content>
        </Layout>
      </Layout>
    </AntApp>
  );
}

export default App;
