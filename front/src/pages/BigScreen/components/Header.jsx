import React from 'react';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

const Header = ({ title, currentTime, apiStatus }) => {
  return (
    <div className="big-screen-header">
      <div className="header-time">
        {currentTime}
      </div>
      
      <div className="header-title">
        <img src="/logo.svg" alt="Logo" width="32" height="32" />
        <h1>{title}</h1>
      </div>
      
      <div className="header-status">
        <span className="header-status-text" style={{ color: 'white' }}>API连接状态:</span>
        {apiStatus === 'connected' ? (
          <CheckCircleOutlined style={{ color: '#52C41A', fontSize: '18px' }} />
        ) : (
          <CloseCircleOutlined style={{ color: '#FF4D4F', fontSize: '18px' }} />
        )}
      </div>
    </div>
  );
};

export default Header;
