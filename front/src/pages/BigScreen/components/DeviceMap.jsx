import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { Tooltip } from 'antd';
import chinaJson from './china.json'; // 我们将创建这个文件

const DeviceMap = ({ devices, onDeviceClick }) => {
  const mapRef = useRef(null);
  
  useEffect(() => {
    if (!mapRef.current) return;
    
    // 注册中国地图数据
    echarts.registerMap('china', chinaJson);
    
    const chart = echarts.init(mapRef.current);
    
    // 准备设备数据点
    const deviceData = devices.map(device => ({
      name: device.name,
      value: [device.lng, device.lat, device.temperature],
      deviceId: device.id,
      status: device.status,
      temperature: device.temperature,
      vibration: device.vibration
    }));
    
    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: function(params) {
          const data = params.data;
          return `
            <div style="font-weight:bold;margin-bottom:5px;">${data.name}</div>
            <div>温度: ${data.temperature}℃</div>
            <div>振动: ${data.vibration} m/s²</div>
            <div>状态: ${
              data.status === 'normal' ? '正常' : 
              data.status === 'warning' ? '预警' : '故障'
            }</div>
          `;
        }
      },
      geo: {
        map: 'china',
        roam: true,
        zoom: 1.2,
        center: [104, 34],
        label: {
          show: false
        },
        itemStyle: {
          areaColor: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.3)',
          borderWidth: 1
        },
        emphasis: {
          itemStyle: {
            areaColor: 'rgba(255, 255, 255, 0.2)'
          },
          label: {
            show: false
          }
        }
      },
      series: [
        {
          type: 'scatter',
          coordinateSystem: 'geo',
          data: deviceData,
          symbolSize: 12,
          symbol: 'circle',
          itemStyle: {
            color: (params) => {
              const status = params.data.status;
              return status === 'normal' ? '#52C41A' : 
                     status === 'warning' ? '#FAAD14' : '#FF4D4F';
            },
            borderColor: '#fff',
            borderWidth: 2
          },
          emphasis: {
            itemStyle: {
              borderWidth: 3,
              shadowBlur: 10,
              shadowColor: 'rgba(255, 255, 255, 0.5)'
            },
            scale: true
          }
        }
      ]
    };
    
    chart.setOption(option);
    
    // 点击事件
    chart.on('click', (params) => {
      if (params.componentType === 'series') {
        const deviceId = params.data.deviceId;
        const device = devices.find(d => d.id === deviceId);
        if (device && onDeviceClick) {
          onDeviceClick(device);
        }
      }
    });
    
    // 响应式调整
    const handleResize = () => {
      chart.resize();
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      chart.dispose();
      window.removeEventListener('resize', handleResize);
    };
  }, [devices, onDeviceClick]);
  
  return (
    <div className="device-map-container">
      <div className="chart-header">
        <div className="chart-title">设备地理分布</div>
      </div>
      <div ref={mapRef} className="device-map" />
    </div>
  );
};

export default DeviceMap;
