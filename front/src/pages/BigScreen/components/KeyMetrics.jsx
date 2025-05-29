import React, { useState, useEffect } from 'react';
import { Progress, Tooltip } from 'antd';
import { DashboardOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

const KeyMetrics = ({ metrics }) => {
  const [animatedMetrics, setAnimatedMetrics] = useState([]);
  
  // 添加动画效果，使数值从0增长到目标值
  useEffect(() => {
    // 初始化所有指标的值为0
    const initialMetrics = metrics.map(metric => ({
      ...metric,
      animatedValue: 0
    }));
    setAnimatedMetrics(initialMetrics);
    
    // 使用动画效果逐渐增加值
    const interval = setInterval(() => {
      setAnimatedMetrics(prevMetrics => {
        const allReachedTarget = prevMetrics.every(
          (m, i) => m.animatedValue >= metrics[i].value
        );
        
        if (allReachedTarget) {
          clearInterval(interval);
          return metrics.map(m => ({ ...m, animatedValue: m.value }));
        }
        
        return prevMetrics.map((m, i) => ({
          ...m,
          animatedValue: m.animatedValue < metrics[i].value
            ? Math.min(m.animatedValue + (metrics[i].value / 20), metrics[i].value)
            : metrics[i].value
        }));
      });
    }, 50);
    
    return () => clearInterval(interval);
  }, [metrics]);
  // 根据指标值和阈值确定状态
  const getStatusClass = (metric) => {
    if (metric.title.includes('温度') || metric.title.includes('振动') || metric.title.includes('故障')) {
      // 对于温度、振动和故障率，值越高越危险
      return metric.value > metric.threshold ? 'error' : 
             metric.value > metric.threshold * 0.8 ? 'warning' : 'normal';
    } else {
      // 对于设备在线率等，值越低越危险
      return metric.value < metric.threshold ? 'error' : 
             metric.value < metric.threshold * 1.2 ? 'warning' : 'normal';
    }
  };

  // 根据状态确定进度条颜色
  const getProgressColor = (status) => {
    switch (status) {
      case 'error':
        return '#FF4D4F';
      case 'warning':
        return '#FAAD14';
      default:
        return '#52C41A';
    }
  };

  return (
    <div className="key-metrics-container">
      {animatedMetrics.map((metric) => {
        const status = getStatusClass(metric);
        const progressPercent = metric.title.includes('率') 
          ? metric.animatedValue 
          : Math.min(100, (metric.animatedValue / metric.threshold) * 100);
        
        // 确定指标的图标
        const getMetricIcon = () => {
          if (metric.title.includes('在线率')) return <DashboardOutlined className="metric-icon" />;
          if (metric.title.includes('温度')) return <span className="metric-icon temperature">℃</span>;
          if (metric.title.includes('振动')) return <span className="metric-icon vibration">~</span>;
          if (metric.title.includes('故障')) return <span className="metric-icon error">!</span>;
          return <DashboardOutlined className="metric-icon" />;
        };
        
        // 确定趋势指示器
        const getTrendIndicator = () => {
          if (status === 'error') {
            return metric.title.includes('在线率') 
              ? <ArrowDownOutlined className="trend-indicator down" /> 
              : <ArrowUpOutlined className="trend-indicator up" />;
          }
          if (status === 'warning') {
            return <span className="trend-indicator warning">•</span>;
          }
          return <span className="trend-indicator normal">•</span>;
        };
        
        return (
          <Tooltip 
            key={metric.id} 
            title={`阈值: ${metric.threshold}${metric.unit}`}
            color="rgba(0, 21, 41, 0.9)"
          >
            <div className={`metric-card ${status}`}>
              <div className="metric-header">
                {getMetricIcon()}
                <div className="metric-title">{metric.title}</div>
                {getTrendIndicator()}
              </div>
              
              <div className="metric-value-container">
                <div className="metric-value">
                  {Math.round(metric.animatedValue * 10) / 10}{metric.unit}
                </div>
              </div>
              
              <Progress
                className="metric-progress"
                percent={progressPercent}
                size="small"
                strokeColor={getProgressColor(status)}
                trailColor="rgba(255, 255, 255, 0.1)"
                showInfo={false}
                strokeWidth={4}
              />
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
};

export default KeyMetrics;
