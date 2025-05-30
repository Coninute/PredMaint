import React from 'react';

// 区域定义，参考户型图
const factoryAreas = [
  { name: '车间A', x: 30, y: 30, width: 120, height: 80, labelX: 60, labelY: 70 },
  { name: '车间B', x: 170, y: 30, width: 120, height: 80, labelX: 200, labelY: 70 },
  { name: '仓库', x: 310, y: 30, width: 150, height: 80, labelX: 340, labelY: 70 },
  { name: '产线区', x: 30, y: 130, width: 430, height: 80, labelX: 240, labelY: 170 },
  { name: '办公区', x: 30, y: 230, width: 120, height: 60, labelX: 50, labelY: 260 },
  { name: '主控室', x: 170, y: 230, width: 120, height: 60, labelX: 200, labelY: 260 },
  { name: '原料区', x: 310, y: 230, width: 150, height: 60, labelX: 340, labelY: 260 }
];

// 设备点示例
const devicePoints = [
  { id: 1, name: 'A-001', x: 70, y: 60, status: 'normal', area: '车间A', temperature: 62, vibration: 4.2 },
  { id: 2, name: 'A-002', x: 120, y: 90, status: 'warning', area: '车间A', temperature: 75, vibration: 5.1 },
  { id: 3, name: 'B-001', x: 200, y: 60, status: 'normal', area: '车间B', temperature: 60, vibration: 3.9 },
  { id: 4, name: 'B-002', x: 250, y: 90, status: 'error', area: '车间B', temperature: 90, vibration: 7.8 },
  { id: 5, name: 'C-001', x: 350, y: 60, status: 'normal', area: '仓库', temperature: 55, vibration: 2.5 },
  { id: 6, name: 'L-001', x: 100, y: 160, status: 'normal', area: '产线区', temperature: 58, vibration: 3.2 },
  { id: 7, name: 'L-002', x: 200, y: 170, status: 'warning', area: '产线区', temperature: 70, vibration: 5.5 },
  { id: 8, name: 'L-003', x: 350, y: 180, status: 'normal', area: '产线区', temperature: 60, vibration: 3.0 },
  { id: 9, name: 'O-001', x: 60, y: 250, status: 'normal', area: '办公区', temperature: 25, vibration: 0.5 },
  { id: 10, name: 'M-001', x: 200, y: 250, status: 'normal', area: '主控室', temperature: 28, vibration: 0.7 },
  { id: 11, name: 'R-001', x: 340, y: 250, status: 'warning', area: '原料区', temperature: 65, vibration: 4.0 }
];

const statusColor = {
  normal: '#52C41A',
  warning: '#FAAD14',
  error: '#FF4D4F'
};

const DeviceMap = ({ devices = devicePoints, onDeviceClick }) => {
  return (
    <div className="device-map-container">
      <div className="chart-header">
        <div className="chart-title">设备地理分布</div>
      </div>
      <svg viewBox="0 0 500 400" width="100%" height="380" style={{ display: 'block' }}>
        {/* 背景渐变和发光 */}
        <defs>
          <radialGradient id="factoryBg" cx="50%" cy="50%" r="80%">
            <stop offset="0%" stopColor="#2a425c" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#162032" stopOpacity="1" />
          </radialGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#4fc3f7" floodOpacity="0.18" />
          </filter>
          <filter id="deviceGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#fff" floodOpacity="0.7" />
          </filter>
        </defs>
        {/* 外墙 */}
        <rect x="15" y="15" width="470" height="290" rx="24" fill="url(#factoryBg)" stroke="#4fc3f7" strokeWidth="3" filter="url(#glow)" />
        {/* 区域分区 */}
        {factoryAreas.map(area => (
          <g key={area.name}>
            <rect x={area.x} y={area.y} width={area.width} height={area.height} rx="10" fill="#22334a" stroke="#4fc3f7" strokeWidth="2" filter="url(#glow)" opacity="0.95" />
            <text x={area.labelX} y={area.labelY} fill="#fff" fontSize="15" fontWeight="bold" opacity="0.92" style={{ textShadow: '0 2px 8px #4fc3f7' }}>{area.name}</text>
          </g>
        ))}
        {/* 产线区多条产线装饰 */}
        <line x1="60" y1="150" x2="440" y2="150" stroke="#4fc3f7" strokeWidth="1.2" opacity="0.13" />
        <line x1="60" y1="170" x2="440" y2="170" stroke="#4fc3f7" strokeWidth="1.2" opacity="0.13" />
        <line x1="60" y1="190" x2="440" y2="190" stroke="#4fc3f7" strokeWidth="1.2" opacity="0.13" />
        {/* 设备点 */}
        {devices.map(device => (
          <g key={device.id} style={{ cursor: 'pointer' }}
            onClick={() => onDeviceClick && onDeviceClick(device)}>
            <circle cx={device.x} cy={device.y} r="13" fill="#fff" opacity="0.10" />
            <circle cx={device.x} cy={device.y} r="9" fill={statusColor[device.status] || '#4fc3f7'} stroke="#fff" strokeWidth="2" filter="url(#deviceGlow)" />
            <text x={device.x} y={device.y + 22} textAnchor="middle" fontSize="12" fill="#fff" opacity="0.85">{device.name}</text>
            <title>{`${device.name}（${device.area}）\n温度: ${device.temperature}℃\n振动: ${device.vibration} m/s²\n状态: ${device.status === 'normal' ? '正常' : device.status === 'warning' ? '预警' : '故障'}`}</title>
          </g>
        ))}
        {/* 装饰高光和网格 */}
        <ellipse cx="250" cy="160" rx="220" ry="110" fill="none" stroke="#4fc3f7" strokeWidth="1.2" opacity="0.08" />
        <ellipse cx="250" cy="160" rx="160" ry="70" fill="none" stroke="#4fc3f7" strokeWidth="1.2" opacity="0.10" />
      </svg>
    </div>
  );
};

export default DeviceMap;
