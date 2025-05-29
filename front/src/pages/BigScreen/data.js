// 模拟设备数据
export const mockDeviceLocations = [
  { id: 'device-001', name: '设备A-001', lat: 30.5, lng: 114.3, status: 'normal', temperature: 45, vibration: 2.3 },
  { id: 'device-002', name: '设备A-002', lat: 31.2, lng: 121.5, status: 'warning', temperature: 78, vibration: 4.5 },
  { id: 'device-003', name: '设备B-001', lat: 39.9, lng: 116.4, status: 'error', temperature: 92, vibration: 7.8 },
  { id: 'device-004', name: '设备B-002', lat: 23.1, lng: 113.3, status: 'normal', temperature: 51, vibration: 1.9 },
  { id: 'device-005', name: '设备C-001', lat: 34.3, lng: 108.9, status: 'warning', temperature: 75, vibration: 5.2 },
  { id: 'device-006', name: '设备C-002', lat: 28.2, lng: 112.9, status: 'normal', temperature: 48, vibration: 2.1 },
  { id: 'device-007', name: '设备D-001', lat: 36.1, lng: 120.4, status: 'normal', temperature: 52, vibration: 1.8 },
  { id: 'device-008', name: '设备D-002', lat: 26.1, lng: 119.3, status: 'error', temperature: 95, vibration: 8.3 },
];

// 模拟关键指标数据
export const mockKeyMetrics = [
  { id: 'metric-001', title: '设备在线率', value: 97, unit: '%', threshold: 90, status: 'normal' },
  { id: 'metric-002', title: '平均温度', value: 62, unit: '℃', threshold: 80, status: 'normal' },
  { id: 'metric-003', title: '平均振动', value: 4.2, unit: 'm/s²', threshold: 6, status: 'normal' },
  { id: 'metric-004', title: '故障率', value: 12, unit: '%', threshold: 15, status: 'normal' },
];

// 模拟温度和振动数据
export const mockTimeSeriesData = {
  timestamps: Array.from({ length: 24 }, (_, i) => {
    const date = new Date();
    date.setHours(date.getHours() - 24 + i);
    return date.toISOString().substring(11, 16); // 格式: HH:MM
  }),
  temperature: Array.from({ length: 24 }, () => Math.floor(40 + Math.random() * 50)),
  vibration: Array.from({ length: 24 }, () => +(1 + Math.random() * 7).toFixed(1)),
};

// 模拟热力图数据
export const mockHeatmapData = [
  ['生产线A', '区域1', Math.random() * 10],
  ['生产线A', '区域2', Math.random() * 10],
  ['生产线A', '区域3', Math.random() * 10],
  ['生产线A', '区域4', Math.random() * 10],
  ['生产线B', '区域1', Math.random() * 10],
  ['生产线B', '区域2', Math.random() * 10],
  ['生产线B', '区域3', Math.random() * 10],
  ['生产线B', '区域4', Math.random() * 10],
  ['生产线C', '区域1', Math.random() * 10],
  ['生产线C', '区域2', Math.random() * 10],
  ['生产线C', '区域3', Math.random() * 10],
  ['生产线C', '区域4', Math.random() * 10],
  ['生产线D', '区域1', Math.random() * 10],
  ['生产线D', '区域2', Math.random() * 10],
  ['生产线D', '区域3', Math.random() * 10],
  ['生产线D', '区域4', Math.random() * 10],
].map(item => {
  // 增加一些高风险区域
  if ((item[0] === '生产线B' && item[1] === '区域3') || 
      (item[0] === '生产线C' && item[1] === '区域2')) {
    return [item[0], item[1], 8 + Math.random() * 2]; // 高风险
  }
  return item;
});

// 模拟故障预警数据
export const mockAlerts = [
  { id: 'alert-001', deviceId: 'device-003', deviceName: '设备B-001', type: '轴承磨损', level: 'high', time: '2025-05-29 20:15:32' },
  { id: 'alert-002', deviceId: 'device-008', deviceName: '设备D-002', type: '温度过高', level: 'high', time: '2025-05-29 19:42:18' },
  { id: 'alert-003', deviceId: 'device-002', deviceName: '设备A-002', type: '振动异常', level: 'medium', time: '2025-05-29 18:30:45' },
  { id: 'alert-004', deviceId: 'device-005', deviceName: '设备C-001', type: '电流波动', level: 'medium', time: '2025-05-29 17:22:10' },
  { id: 'alert-005', deviceId: 'device-001', deviceName: '设备A-001', type: '润滑油不足', level: 'low', time: '2025-05-29 15:10:05' },
];

// 模拟维护记录
export const mockMaintenanceRecords = [
  { id: 'maint-001', deviceId: 'device-003', time: '2025-05-28 14:30:22', operator: '张工程师', action: '更换轴承' },
  { id: 'maint-002', deviceId: 'device-005', time: '2025-05-27 11:15:48', operator: '李技术员', action: '调整电机' },
  { id: 'maint-003', deviceId: 'device-008', time: '2025-05-26 09:40:33', operator: '王维修师', action: '降温处理' },
  { id: 'maint-004', deviceId: 'device-002', time: '2025-05-25 16:20:15', operator: '赵工程师', action: '紧固螺栓' },
  { id: 'maint-005', deviceId: 'device-001', time: '2025-05-24 10:05:42', operator: '刘技术员', action: '添加润滑油' },
];

// 中国地图数据（简化版，仅包含主要省份中心点）
export const mockMapData = [
  { name: '北京', value: [116.4, 39.9] },
  { name: '上海', value: [121.5, 31.2] },
  { name: '广州', value: [113.3, 23.1] },
  { name: '武汉', value: [114.3, 30.5] },
  { name: '西安', value: [108.9, 34.3] },
  { name: '长沙', value: [112.9, 28.2] },
  { name: '青岛', value: [120.4, 36.1] },
  { name: '福州', value: [119.3, 26.1] },
];
