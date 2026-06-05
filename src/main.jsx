import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          colorBgContainer: '#f0f3fb',
          colorBorder: '#b8c4de',
          colorText: '#1a1f36',
          colorTextSecondary: '#5c6589',
          borderRadius: 14,
          fontFamily: 'DM Sans, Inter, ui-sans-serif, system-ui, sans-serif',
        },
      }}
    >
      <App />
    </ConfigProvider>
  </React.StrictMode>,
);
