import { Empty, List, Skeleton, Typography } from 'antd';
import { MessageOutlined } from '@ant-design/icons';

function ConversationSidebar({ conversations, activeConversationId, loading, onSelect }) {
  if (loading) {
    return <Skeleton active paragraph={{ rows: 8 }} />;
  }

  if (!conversations.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No saved chats yet" />;
  }

  return (
    <List
      className="conversation-list"
      dataSource={conversations}
      renderItem={(item) => (
        <List.Item
          className={item.conversationId === activeConversationId ? 'conversation active' : 'conversation'}
          onClick={() => onSelect(item.conversationId)}
        >
          <MessageOutlined />
          <div className="conversation-copy">
            <Typography.Text ellipsis>{item.title}</Typography.Text>
            <span>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.updatedAt))}</span>
          </div>
        </List.Item>
      )}
    />
  );
}

export default ConversationSidebar;
