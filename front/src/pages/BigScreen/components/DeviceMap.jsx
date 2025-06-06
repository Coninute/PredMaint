import React from 'react';
import factoryImg from '../../../assets/factory.jpg';
import { GlobalOutlined } from '@ant-design/icons';

const DeviceMap = ({ devices, onDeviceClick }) => (
  <div className="time-series-container" style={{ height: '100%', position: 'relative' }}>
    <div className="chart-header">
      <div className="chart-title">
        <GlobalOutlined style={{ marginRight: '8px', fontSize: '18px', color: '#4fc3f7' }} />
        设备地理分布
      </div>
    </div>
    <div className="device-map" style={{ height: 'calc(100% - 30px)', position: 'relative' }}>
      <img
        src={factoryImg}
        alt="工厂平面图"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: '4px',
          display: 'block'
        }}
      />
      {/* 设备标点 */}
      {devices && devices.map(device => (
        <div
          key={device.id}
          className="device-marker"
          style={{
            position: 'absolute',
            left: `${device.x}%`,
            top: `${device.y}%`,
            transform: 'translate(-50%, -100%)',
            cursor: 'pointer',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
          onClick={() => onDeviceClick && onDeviceClick(device)}
        >
          <div style={{
            width: 16,
            height: 16,
            background: device.status === 'normal' ? '#52c41a' : device.status === 'warning' ? '#faad14' : '#ff4d4f',
            border: '2px solid #fff',
            borderRadius: '50%',
            boxShadow: '0 0 6px #4fc3f7',
          }} />
          <div style={{
            marginTop: 2,
            background: 'rgba(0,0,0,0.7)',
            color: '#fff',
            fontSize: 12,
            padding: '2px 6px',
            borderRadius: 4,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}>{device.name}</div>
        </div>
      ))}
    </div>
  </div>
);

export default DeviceMap;
