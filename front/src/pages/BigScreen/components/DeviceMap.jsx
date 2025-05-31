import React from 'react';
import factoryImg from '../../../assets/factory.jpg';
import { GlobalOutlined } from '@ant-design/icons';

const DeviceMap = ({ devices, onDeviceClick }) => {
  return (
    <div className="time-series-container" style={{ height: '100%' }}>
      <div className="chart-header">
        <div className="chart-title">
          <GlobalOutlined style={{ marginRight: '8px', fontSize: '18px', color: '#4fc3f7' }} />
          设备地理分布
        </div>
      </div>
      <div
        className="device-map"
        style={{ position: 'relative', height: '380px' }}
      >
        {/* 工厂图片 */}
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
      </div>
    </div>
  );
};

export default DeviceMap;
