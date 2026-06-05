import { Avatar, Typography } from 'antd';
import { RobotOutlined, UserOutlined } from '@ant-design/icons';

function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={'message-row ' + (isUser ? 'message-row-user' : 'message-row-ai')}>
      {!isUser && (
        <Avatar
          className="message-avatar avatar-ai"
          size={32}
          icon={<RobotOutlined />}
        />
      )}
      <div
        className={
          'message-bubble ' +
          (isUser ? 'bubble-user' : 'bubble-ai') +
          (message.error ? ' bubble-error' : '')
        }
      >
        <Typography.Paragraph>{message.content}</Typography.Paragraph>
        <span className="timestamp">
          {new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(
            new Date(message.createdAt),
          )}
        </span>
      </div>
      {isUser && (
        <Avatar
          className="message-avatar avatar-user"
          size={32}
          icon={<UserOutlined />}
        />
      )}
    </div>
  );
}

export default MessageBubble;
