import { useEffect, useRef } from 'react';
import { Spin } from 'antd';
import MessageBubble from './MessageBubble';

function ChatWindow({ messages, loading }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  return (
    <div className="chat-window" role="log" aria-live="polite" aria-label="Chat messages">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {loading && (
        <div className="typing-row">
          <div className="typing-bubble">
            <Spin size="small" />
            <span>AI is thinking…</span>
          </div>
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}

export default ChatWindow;
