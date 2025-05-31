import { useState, useEffect, useRef } from 'react';
import { Modal, Row, Col, Card, Statistic, Progress, Badge, Tag, Button, List, Table, Space, Tooltip } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  DownloadOutlined,
  ToolOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import * as echarts from 'echarts';
import './styles.css';

// 导入模拟数据
import {
  mockDeviceLocations,
  mockKeyMetrics,
  mockTimeSeriesData,
  mockHeatmapData,
  mockAlerts,
  mockMaintenanceRecords,
  mockMapData
} from './data.js';

// 导入视频和图片资源
import factoryVideo from '../../assets/factory.mp4';

// 导入子组件
import Header from './components/Header';
import DeviceMap from './components/DeviceMap';
import KeyMetrics from './components/KeyMetrics';
import TimeSeriesChart from './components/TimeSeriesChart';
import HeatmapChart from './components/HeatmapChart';
import AlertPanel from './components/AlertPanel';
import OperationPanel from './components/OperationPanel';

const BigScreen = ({ visible, onClose }) => {
  const [timeRange, setTimeRange] = useState('1h');
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString());
  const [apiStatus, setApiStatus] = useState('connected'); // 'connected' or 'disconnected'

  // 更新当前时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 模拟API连接状态变化
  useEffect(() => {
    const statusTimer = setInterval(() => {
      setApiStatus(Math.random() > 0.1 ? 'connected' : 'disconnected');
    }, 30000); // 每30秒有10%的概率断开连接

    return () => clearInterval(statusTimer);
  }, []);

  // 处理设备点击
  const handleDeviceClick = (device) => {
    setSelectedDevice(device);
    // 这里可以添加更多逻辑，如显示设备详情弹窗等
  };

  // 处理时间范围变化
  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    // 这里可以添加根据时间范围获取数据的逻辑
  };

  // 处理立即维护
  const handleMaintenance = () => {
    // 这里可以添加维护逻辑
    console.log('维护设备:', selectedDevice);
  };

  // 处理导出数据
  const handleExportData = () => {
    // 这里可以添加导出数据逻辑
    console.log('导出数据:', timeRange);
  };

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      footer={null}
      width="100vw"
      style={{ top: 0, padding: 0, margin: 0, maxWidth: '100vw' }}
      bodyStyle={{ padding: 0, margin: 0, height: '100vh', width: '100vw', overflow: 'hidden' }}
      wrapClassName="big-screen-modal-wrapper"
      className="big-screen-modal"
      destroyOnClose
      maskClosable={false}
      keyboard={false}
      closable
    >
      <div className="big-screen-container">
        {/* 顶部区域 */}
        <Header
          title="工业设备监控平台"
          currentTime={currentTime}
          apiStatus={apiStatus}
        />

        <div className="big-screen-content">
          {/* 左侧区域 */}
          <div className="left-panel">
            <div className="metrics-section">
              <div className="panel-title">
                <ReloadOutlined style={{ marginRight: '8px', fontSize: '18px', color: '#4fc3f7' }} />
                <span>设备情况</span>
              </div>
              <KeyMetrics metrics={mockKeyMetrics} />
            </div>
            {/* 实时视频模块 */}
            <div className="realtime-video-container">
              <div className="panel-title">
                <span role="img" aria-label="video" style={{ marginRight: '8px', fontSize: '18px', color: '#4fc3f7' }}>📹</span>
                <span>实时视频</span>
              </div>
              <video
                className="realtime-video"
                src={factoryVideo}
                autoPlay
                loop
                muted
                controls
                style={{
                  width: '100%',
                  height: '170px',
                  objectFit: 'cover',
                  borderRadius: '4px',
                  background: '#000'
                }}
              >
                您的浏览器不支持视频播放。
              </video>
              {/* 可扩展摄像头切换等功能 */}
            </div>
            {/* 设备事件流模块 */}
            <div className="event-stream-container">
              <div className="panel-title">
                <span role="img" aria-label="events" style={{ marginRight: '8px', fontSize: '18px', color: '#4fc3f7' }}>📊</span>
                <span>设备事件流</span>
              </div>
              {/* 这里用静态数据演示，后续可接入真实事件 */}
              <ul className="event-list">
                <li className="event-item normal"><span className="event-time">19:10:01</span><span className="event-content">设备A-001 正常启动</span></li>
                <li className="event-item warning"><span className="event-time">19:09:45</span><span className="event-content">设备B-002 温度偏高</span></li>
                <li className="event-item error"><span className="event-time">19:08:30</span><span className="event-content">设备C-003 故障停机</span></li>
                <li className="event-item normal"><span className="event-time">19:07:12</span><span className="event-content">设备A-001 维护完成</span></li>
              </ul>
            </div>
          </div>

          {/* 中间区域 */}
          <div className="center-panel">
            <div className="center-flex-col">
              <div className="center-area1">
                <DeviceMap
                  devices={mockDeviceLocations}
                  onDeviceClick={handleDeviceClick}
                />
              </div>
              <div className="center-area2">
                <TimeSeriesChart
                  data={mockTimeSeriesData}
                  timeRange={timeRange}
                  onTimeRangeChange={handleTimeRangeChange}
                />
              </div>
            </div>
          </div>

          {/* 右侧区域 */}
          <div className="right-panel">
            <AlertPanel alerts={mockAlerts} onAlertClick={handleDeviceClick} />
            <OperationPanel
              maintenanceRecords={mockMaintenanceRecords}
              onMaintenance={handleMaintenance}
              onExportData={handleExportData}
              selectedDevice={selectedDevice}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default BigScreen;
