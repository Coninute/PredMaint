import { useState, useEffect } from 'react';
import { Modal } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import './styles.css';
import * as XLSX from 'xlsx';

// 导入模拟数据
import {
  mockDeviceLocations,
  mockKeyMetrics,
  mockTimeSeriesData,
  mockAlerts,
  mockMaintenanceRecords,
  mockEventFlowData
} from './data.js';

// 视频资源路径（public目录下）
const factoryVideo = '/factory.mp4';

// 导入子组件
import Header from './components/Header';
import DeviceMap from './components/DeviceMap';
import KeyMetrics from './components/KeyMetrics';
import TimeSeriesChart from './components/TimeSeriesChart';

import AlertPanel from './components/AlertPanel';
import OperationPanel from './components/OperationPanel';
import EventFlow from './components/EventFlow';
import DeviceDetail from './components/DeviceDetail';

// 导入api
import { getDeviceList } from '@/api/devic'

const BigScreen = ({ visible, onClose }) => {
  // 获取设备列表
  const [deviceList, setDeviceList] = useState([]);
  const fetchDeviceList = async () => {
    const res = await getDeviceList();
    if (res.code === 200) {
      setDeviceList(res.rows);
    }
  }


  const [timeRange, setTimeRange] = useState('1h');
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceDetailVisible, setDeviceDetailVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString());
  const [apiStatus, setApiStatus] = useState('connected'); // 'connected' or 'disconnected'
  // 新增维护记录状态
  const [maintenanceRecords, setMaintenanceRecords] = useState([...mockMaintenanceRecords]);

  // 计算关键指标（优先用接口数据，没有则用静态数据）
  let keyMetrics = mockKeyMetrics;
  if (deviceList && deviceList.length > 0) {
    keyMetrics = [
      {
        id: 1,
        title: '设备在线率',
        value: Math.round(deviceList.filter(item => item.status !== '预警' && item.status !== '故障').length / deviceList.length * 100),
        threshold: 90,
        unit: '%'
      },
      {
        id: 2,
        title: '平均温度',
        value: Number((deviceList.reduce((sum, item) => sum + (typeof item.temperature === 'number' ? item.temperature : (Math.random() * 30 + 40)), 0) / deviceList.length).toFixed(1)),
        threshold: 80,
        unit: '℃'
      },
      {
        id: 3,
        title: '平均振动',
        value: Number((deviceList.reduce((sum, item) => sum + (typeof item.vibration === 'number' ? item.vibration : (Math.random() * 3 + 2)), 0) / deviceList.length).toFixed(1)),
        threshold: 8,
        unit: 'm/s²'
      },
      {
        id: 4,
        title: '故障率',
        value: Math.round(deviceList.filter(item => item.status === '故障').length / deviceList.length * 100),
        threshold: 10,
        unit: '%'
      }
    ];
  }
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
    setDeviceDetailVisible(true);
  };

  // 处理故障预警卡片点击
  const handleAlertClick = (alertDevice) => {
    setSelectedDevice({ ...alertDevice });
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

  // 新增维护记录
  const handleAddMaintenance = (newRecord) => {
    setMaintenanceRecords((prev) => [newRecord, ...prev]);
  };

  // 处理导出数据
  const handleExportData = () => {
    // 1. 生成表格数据
    const data = maintenanceRecords.map(record => ({
      时间: record.time.split(' ')[0],
      设备: record.deviceId,
      操作人: record.operator,
      操作内容: record.action
    }));
    // 2. 创建 worksheet 和 workbook
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '维护记录');
    // 3. 导出为 Excel 文件
    XLSX.writeFile(workbook, `维护记录_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      footer={null}
      width="100vw"
      style={{ top: 0, padding: 0, margin: 0, maxWidth: '100vw' }}
      styles={{
        body: {
          padding: 0,
          margin: 0,
          height: '100vh',
          width: '100vw',
          overflow: 'hidden'
        }
      }}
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
              <KeyMetrics metrics={keyMetrics} />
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
                playsInline
                controls
                style={{
                  width: '100%',
                  height: '220px',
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
            <EventFlow events={mockEventFlowData} />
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
              maintenanceRecords={maintenanceRecords}
              onMaintenance={handleMaintenance}
              onExportData={handleExportData}
              selectedDevice={selectedDevice}
              onAddMaintenance={handleAddMaintenance}
            />
          </div>
        </div>
      </div>

      {/* 设备详情弹窗 */}
      <DeviceDetail
        visible={deviceDetailVisible}
        device={selectedDevice}
        onClose={() => setDeviceDetailVisible(false)}
      />
    </Modal>
  );
};

export default BigScreen;