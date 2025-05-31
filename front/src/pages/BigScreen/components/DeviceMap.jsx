import React from 'react';
import factoryImg from '../../../assets/factory.jpg';

const DeviceMap = () => {
  return (
    <div className="device-map-container">
      <div className="chart-header">
        <div className="chart-title">设备地理分布</div>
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
            borderRadius: '8px',
            display: 'block'
          }}
        />
      </div>
    </div>
  );
};

export default DeviceMap;
