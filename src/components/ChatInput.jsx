import { useState } from 'react';
import { Button, Input } from 'antd';
import { SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;

function ChatInput({ loading, onSend }) {
  const [value, setValue] = useState('');

  const handleSubmit = () => {
    const text = value.trim();
    if (!text || loading) return;
    onSend(text);
    setValue('');
  };

  return (
    <div className="composer-wrapper">
      <div className="composer">
        <TextArea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onPressEnter={(event) => {
            if (!event.shiftKey) {
              event.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Message the assistant…"
          autoSize={{ minRows: 1, maxRows: 5 }}
          disabled={loading}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          loading={loading}
          onClick={handleSubmit}
          aria-label="Send message"
        />
      </div>
      <p className="composer-hint">Press Enter to send, Shift + Enter for a new line</p>
    </div>
  );
}

export default ChatInput;
