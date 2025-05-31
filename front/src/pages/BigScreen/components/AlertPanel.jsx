import React, { useEffect, useState } from 'react';
import { Badge, Tag, Tooltip } from 'antd';
import { WarningOutlined, ExclamationCircleOutlined, AlertOutlined, BellOutlined } from '@ant-design/icons';

const AlertPanel = ({ alerts, onAlertClick }) => {
  const [animatedAlerts, setAnimatedAlerts] = useState([]);

  // 添加动画效果，新的预警会闪烁
  useEffect(() => {
    setAnimatedAlerts(alerts.map(alert => ({
      ...alert,
      isNew: alert.level === 'high' // 高级预警会有闪烁效果
    })));

    // 5秒后停止闪烁
    const timer = setTimeout(() => {
      setAnimatedAlerts(prev => prev.map(alert => ({
        ...alert,
        isNew: false
      })));
    }, 5000);

    return () => clearTimeout(timer);
  }, [alerts]);
  // 根据预警等级获取图标
  const getAlertIcon = (level) => {
    switch (level) {
      case 'high':
        return <ExclamationCircleOutlined style={{ color: '#FF4D4F' }} />;
      case 'medium':
        return <WarningOutlined style={{ color: '#FAAD14' }} />;
      case 'low':
        return <AlertOutlined style={{ color: '#52C41A' }} />;
      default:
        return <WarningOutlined />;
    }
  };

  // 根据预警等级获取标签颜色
  const getAlertTagColor = (level) => {
    switch (level) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  // 根据预警等级获取文本
  const getAlertLevelText = (level) => {
    switch (level) {
      case 'high':
        return '高';
      case 'medium':
        return '中';
      case 'low':
        return '低';
      default:
        return '未知';
    }
  };

  return (
    <div className="alert-panel-container">
      <div className="alert-header">
        <div className="alert-title">
          <BellOutlined className="alert-icon pulse" />
          <span>故障预警</span>
        </div>
        <Tooltip title={`${alerts.filter(alert => alert.level === 'high').length} 个高级预警`}>
          <Badge
            count={alerts.filter(alert => alert.level === 'high').length}
            overflowCount={99}
            style={{ backgroundColor: '#ff4d4f', boxShadow: '0 0 10px rgba(255, 77, 79, 0.5)' }}
          />
        </Tooltip>
      </div>

      <div className="alert-list custom-scrollbar">
        {animatedAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`alert-item ${alert.level} ${alert.isNew ? 'alert-new' : ''}`}
            onClick={() => onAlertClick && onAlertClick({ id: alert.deviceId, name: alert.deviceName })}
          >
            <div className="alert-item-header">
              <span className="device-name">{alert.deviceName}</span>
              <Tag className={`alert-tag ${getAlertTagColor(alert.level)}`}>
                {getAlertLevelText(alert.level)}级预警
              </Tag>
            </div>

            <div className="alert-item-content">
              <div className="alert-info">
                {getAlertIcon(alert.level)}
                <span className="alert-type">{alert.type}</span>
              </div>
              <div className="alert-item-time">
                {alert.time.split(' ')[1]}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertPanel;
