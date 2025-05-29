import { useState, useEffect, useRef } from 'react';
import { Row, Col, Card, Statistic, Progress, Badge, Select, Typography, Spin, Button, Divider, Tooltip, DatePicker, Space, Tag, Avatar, List, Dropdown, Menu, Tabs } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  DesktopOutlined,
  ReloadOutlined,
  CalendarOutlined,
  BellOutlined,
  SettingOutlined,
  DashboardOutlined,
  ThunderboltOutlined,
  AlertOutlined,
  ToolOutlined,
  ClockCircleOutlined,
  AreaChartOutlined,
  PieChartOutlined,
  BarChartOutlined,
  LineChartOutlined,
  RiseOutlined,
  FallOutlined,
  AimOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import * as echarts from 'echarts';
import { useNavigate } from 'react-router-dom';
import {
  mockDashboardStats,
  mockDevicePerformance,
  mockAlarmStatistics,
  mockWarningList,
  mockRegionalDeviceData
} from './data.js';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(mockDashboardStats);
  const [performance, setPerformance] = useState(mockDevicePerformance);
  const [alarmStats, setAlarmStats] = useState(mockAlarmStatistics);
  const [warningList, setWarningList] = useState(mockWarningList);
  const [filterType, setFilterType] = useState('all');
  const [timeRange, setTimeRange] = useState('today');
  const [refreshing, setRefreshing] = useState(false);
  const [regionalData, setRegionalData] = useState(mockRegionalDeviceData);
  const [activeTab, setActiveTab] = useState('overview');

  const tempChartRef = useRef(null);
  const vibrationChartRef = useRef(null);
  const faultChartRef = useRef(null);
  const deviceHealthChartRef = useRef(null);
  const regionMapChartRef = useRef(null);
  const alarmTrendChartRef = useRef(null);

  // 初始化图表
  // 刷新数据函数
  const refreshData = () => {
    setRefreshing(true);
    // 模拟数据加载
    setTimeout(() => {
      setRefreshing(false);
      // 这里可以添加实际的数据刷新逻辑
    }, 1500);
  };

  // 处理时间范围变化
  const handleTimeRangeChange = (value) => {
    setTimeRange(value);
    // 根据时间范围筛选数据的逻辑
  };

  useEffect(() => {
    setLoading(false);
    if (!loading && Object.keys(performance).length > 0) {
      // 初始化温度趋势图表
      if (tempChartRef.current) {
        const tempChart = echarts.init(tempChartRef.current);
        tempChart.setOption({
          title: {
            text: '设备温度趋势',
            left: 'center',
            textStyle: {
              fontWeight: 'normal',
              fontSize: 16,
              color: '#333'
            }
          },
          tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#eee',
            borderWidth: 1,
            textStyle: {
              color: '#333'
            },
            formatter: function (params) {
              let result = `<div style="font-weight:bold;margin-bottom:5px;">${params[0].name}</div>`;
              params.forEach(param => {
                result += `<div style="display:flex;align-items:center;">
                  <span style="display:inline-block;width:10px;height:10px;background-color:${param.color};margin-right:5px;"></span>
                  <span>${param.seriesName}: ${param.value}°C</span>
                </div>`;
              });
              return result;
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: performance.categories,
            axisLine: {
              lineStyle: {
                color: '#ddd'
              }
            },
            axisLabel: {
              color: '#666'
            }
          },
          yAxis: {
            type: 'value',
            name: '温度 (°C)',
            nameTextStyle: {
              color: '#666'
            },
            axisLine: {
              show: false
            },
            axisLabel: {
              color: '#666'
            },
            splitLine: {
              lineStyle: {
                color: '#eee'
              }
            }
          },
          series: [
            {
              name: '温度',
              type: 'line',
              smooth: true,
              data: performance.data.map(item => item.value),
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [
                    { offset: 0, color: 'rgba(24, 144, 255, 0.4)' },
                    { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
                  ]
                }
              },
              itemStyle: {
                color: '#1890FF',
                borderWidth: 2
              },
              lineStyle: {
                width: 3,
                shadowColor: 'rgba(0, 0, 0, 0.2)',
                shadowBlur: 10
              },
              emphasis: {
                itemStyle: {
                  borderWidth: 4,
                  shadowBlur: 10,
                  shadowColor: 'rgba(0, 0, 0, 0.3)'
                }
              },
              markPoint: {
                symbol: 'pin',
                symbolSize: 40,
                data: [
                  { type: 'max', name: '最大值' },
                  { type: 'min', name: '最小值' }
                ]
              }
            }
          ]
        });

        window.addEventListener('resize', () => {
          tempChart.resize();
        });
      }

      // 振动趋势图
      if (vibrationChartRef.current) {
        const vibrationChart = echarts.init(vibrationChartRef.current);
        vibrationChart.setOption({
          title: {
            text: '设备振动趋势',
            left: 'center',
            textStyle: {
              fontWeight: 'normal',
              fontSize: 16,
              color: '#333'
            }
          },
          tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#eee',
            borderWidth: 1,
            textStyle: {
              color: '#333'
            },
            formatter: function (params) {
              let result = `<div style="font-weight:bold;margin-bottom:5px;">${params[0].name}</div>`;
              params.forEach(param => {
                result += `<div style="display:flex;align-items:center;">
                  <span style="display:inline-block;width:10px;height:10px;background-color:${param.color};margin-right:5px;"></span>
                  <span>${param.seriesName}: ${param.value} m/s²</span>
                </div>`;
              });
              return result;
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: performance.categories,
            axisLine: {
              lineStyle: {
                color: '#ddd'
              }
            },
            axisLabel: {
              color: '#666'
            }
          },
          yAxis: {
            type: 'value',
            name: '振动 (m/s²)',
            nameTextStyle: {
              color: '#666'
            },
            axisLine: {
              show: false
            },
            axisLabel: {
              color: '#666'
            },
            splitLine: {
              lineStyle: {
                color: '#eee'
              }
            }
          },
          series: [
            {
              name: '振动',
              type: 'line',
              smooth: true,
              data: performance.data.map(item => item.value),
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [
                    { offset: 0, color: 'rgba(250, 173, 20, 0.4)' },
                    { offset: 1, color: 'rgba(250, 173, 20, 0.1)' }
                  ]
                }
              },
              itemStyle: {
                color: '#FAAD14',
                borderWidth: 2
              },
              lineStyle: {
                width: 3,
                shadowColor: 'rgba(0, 0, 0, 0.2)',
                shadowBlur: 10
              },
              emphasis: {
                itemStyle: {
                  borderWidth: 4,
                  shadowBlur: 10,
                  shadowColor: 'rgba(0, 0, 0, 0.3)'
                }
              },
              markPoint: {
                symbol: 'pin',
                symbolSize: 40,
                data: [
                  { type: 'max', name: '最大值' },
                  { type: 'min', name: '最小值' }
                ]
              }
            }
          ]
        });

        window.addEventListener('resize', () => {
          vibrationChart.resize();
        });
      }

      // 故障次数柱状图
      if (faultChartRef.current) {
        const faultChart = echarts.init(faultChartRef.current);
        faultChart.setOption({
          title: {
            text: '生产线故障次数统计',
            left: 'center',
            textStyle: {
              fontWeight: 'normal',
              fontSize: 16,
              color: '#333'
            }
          },
          tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#eee',
            borderWidth: 1,
            textStyle: {
              color: '#333'
            },
            formatter: function (params) {
              return `<div style="font-weight:bold;">${params.name}</div>
                <div style="display:flex;align-items:center;margin-top:5px;">
                  <span style="display:inline-block;width:10px;height:10px;background-color:${params.color};margin-right:5px;"></span>
                  <span>${params.seriesName}: ${params.value}次</span>
                </div>`;
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: performance.categories,
            axisLine: {
              lineStyle: {
                color: '#ddd'
              }
            },
            axisLabel: {
              color: '#666',
              rotate: 30,
              interval: 0
            }
          },
          yAxis: {
            type: 'value',
            name: '故障次数',
            nameTextStyle: {
              color: '#666'
            },
            axisLine: {
              show: false
            },
            axisLabel: {
              color: '#666'
            },
            splitLine: {
              lineStyle: {
                color: '#eee'
              }
            }
          },
          series: [
            {
              name: '故障次数',
              type: 'bar',
              barWidth: '60%',
              data: performance.data.map(item => item.value),
              itemStyle: {
                color: function (params) {
                  const colorList = ['#FF4D4F', '#FAAD14', '#52C41A', '#1890FF', '#722ED1', '#13C2C2', '#FA541C', '#2F54EB', '#FA8C16', '#EB2F96'];
                  return colorList[params.dataIndex % colorList.length];
                },
                borderRadius: [4, 4, 0, 0]
              },
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowColor: 'rgba(0, 0, 0, 0.3)'
                }
              },
              label: {
                show: true,
                position: 'top',
                formatter: '{c}次',
                fontSize: 12,
                color: '#666'
              }
            }
          ]
        });

        window.addEventListener('resize', () => {
          faultChart.resize();
        });
      }

      // 设备健康状态饼图
      if (deviceHealthChartRef.current) {
        const deviceHealthChart = echarts.init(deviceHealthChartRef.current);
        deviceHealthChart.setOption({
          title: {
            text: '设备健康状态分布',
            left: 'center',
            textStyle: {
              fontWeight: 'normal',
              fontSize: 16,
              color: '#333'
            }
          },
          tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#eee',
            borderWidth: 1,
            textStyle: {
              color: '#333'
            },
            formatter: function (params) {
              return `<div style="font-weight:bold;">${params.name}</div>
                <div style="display:flex;align-items:center;margin-top:5px;">
                  <span style="display:inline-block;width:10px;height:10px;background-color:${params.color};margin-right:5px;"></span>
                  <span>${params.value}台 (${params.percent}%)</span>
                </div>`;
            }
          },
          legend: {
            orient: 'vertical',
            right: 10,
            top: 'center',
            itemWidth: 14,
            itemHeight: 14,
            itemGap: 15,
            textStyle: {
              color: '#666'
            },
            formatter: name => {
              const item = performance.data.find(i => i.name === name);
              return `${name}: ${item ? item.value : 0}台`;
            }
          },
          series: [
            {
              name: '设备健康状态',
              type: 'pie',
              radius: ['40%', '70%'],
              center: ['40%', '50%'],
              avoidLabelOverlap: false,
              itemStyle: {
                borderRadius: 8,
                borderColor: '#fff',
                borderWidth: 2
              },
              label: {
                show: false,
                position: 'center'
              },
              emphasis: {
                label: {
                  show: true,
                  fontSize: 16,
                  fontWeight: 'bold'
                },
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
              },
              labelLine: {
                show: false
              },
              data: [
                { value: 180, name: '正常运行', itemStyle: { color: '#52C41A' } },
                { value: 48, name: '轻微异常', itemStyle: { color: '#FAAD14' } },
                { value: 28, name: '需要维护', itemStyle: { color: '#FF4D4F' } }
              ]
            }
          ]
        });

        window.addEventListener('resize', () => {
          deviceHealthChart.resize();
        });
      }

      // 区域设备分布图
      if (regionMapChartRef.current) {
        const regionMapChart = echarts.init(regionMapChartRef.current);
        regionMapChart.setOption({
          title: {
            text: '区域设备分布',
            left: 'center',
            textStyle: {
              fontWeight: 'normal',
              fontSize: 16,
              color: '#333'
            }
          },
          tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#eee',
            borderWidth: 1,
            textStyle: {
              color: '#333'
            },
            formatter: function (params) {
              const data = params.data;
              return `<div style="font-weight:bold;margin-bottom:5px;">${data.region}</div>
                <div>设备总数: ${data.total}台</div>
                <div>在线设备: ${data.online}台 (${Math.round((data.online / data.total) * 100)}%)</div>
                <div>故障设备: ${data.warning}台 (${Math.round((data.warning / data.total) * 100)}%)</div>
                <div>离线设备: ${data.offline}台 (${Math.round((data.offline / data.total) * 100)}%)</div>`;
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: regionalData.map(item => item.region),
            axisLine: {
              lineStyle: {
                color: '#ddd'
              }
            },
            axisLabel: {
              color: '#666',
              interval: 0
            }
          },
          yAxis: {
            type: 'value',
            name: '设备数量',
            nameTextStyle: {
              color: '#666'
            },
            axisLine: {
              show: false
            },
            axisLabel: {
              color: '#666'
            },
            splitLine: {
              lineStyle: {
                color: '#eee'
              }
            }
          },
          series: [
            {
              name: '在线设备',
              type: 'bar',
              stack: 'total',
              barWidth: '60%',
              label: {
                show: false
              },
              emphasis: {
                focus: 'series'
              },
              data: regionalData.map(item => ({
                value: item.online,
                region: item.region,
                total: item.total,
                online: item.online,
                warning: item.warning,
                offline: item.offline
              })),
              itemStyle: {
                color: '#52C41A'
              }
            },
            {
              name: '故障设备',
              type: 'bar',
              stack: 'total',
              label: {
                show: false
              },
              emphasis: {
                focus: 'series'
              },
              data: regionalData.map(item => ({
                value: item.warning,
                region: item.region,
                total: item.total,
                online: item.online,
                warning: item.warning,
                offline: item.offline
              })),
              itemStyle: {
                color: '#FAAD14'
              }
            },
            {
              name: '离线设备',
              type: 'bar',
              stack: 'total',
              label: {
                show: false
              },
              emphasis: {
                focus: 'series'
              },
              data: regionalData.map(item => ({
                value: item.offline,
                region: item.region,
                total: item.total,
                online: item.online,
                warning: item.warning,
                offline: item.offline
              })),
              itemStyle: {
                color: '#8C8C8C'
              }
            }
          ]
        });

        window.addEventListener('resize', () => {
          regionMapChart.resize();
        });
      }

      // 告警趋势图
      if (alarmTrendChartRef.current) {
        const alarmTrendChart = echarts.init(alarmTrendChartRef.current);
        alarmTrendChart.setOption({
          title: {
            text: '告警趋势',
            left: 'center',
            textStyle: {
              fontWeight: 'normal',
              fontSize: 16,
              color: '#333'
            }
          },
          tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#eee',
            borderWidth: 1,
            textStyle: {
              color: '#333'
            },
            formatter: function (params) {
              let result = `<div style="font-weight:bold;margin-bottom:5px;">${params[0].name}</div>`;
              params.forEach(param => {
                result += `<div style="display:flex;align-items:center;">
                  <span style="display:inline-block;width:10px;height:10px;background-color:${param.color};margin-right:5px;"></span>
                  <span>${param.seriesName}: ${param.value}次</span>
                </div>`;
              });
              return result;
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: alarmStats.trend.map(item => item.date.substring(5)),
            axisLine: {
              lineStyle: {
                color: '#ddd'
              }
            },
            axisLabel: {
              color: '#666',
              interval: 0,
              rotate: 30
            }
          },
          yAxis: {
            type: 'value',
            name: '告警次数',
            nameTextStyle: {
              color: '#666'
            },
            axisLine: {
              show: false
            },
            axisLabel: {
              color: '#666'
            },
            splitLine: {
              lineStyle: {
                color: '#eee'
              }
            }
          },
          series: [
            {
              name: '告警次数',
              type: 'line',
              smooth: true,
              symbol: 'emptyCircle',
              symbolSize: 8,
              data: alarmStats.trend.map(item => item.count),
              itemStyle: {
                color: '#FF4D4F'
              },
              lineStyle: {
                width: 3,
                shadowColor: 'rgba(0, 0, 0, 0.2)',
                shadowBlur: 10
              },
              areaStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [
                    { offset: 0, color: 'rgba(255, 77, 79, 0.4)' },
                    { offset: 1, color: 'rgba(255, 77, 79, 0.1)' }
                  ]
                }
              },
              markPoint: {
                symbol: 'pin',
                symbolSize: 40,
                data: [
                  { type: 'max', name: '最大值' },
                  { type: 'min', name: '最小值' }
                ]
              }
            }
          ]
        });

        window.addEventListener('resize', () => {
          alarmTrendChart.resize();
        });
      }

      // 结束图表初始化
    }

    // 返回清理函数
    return () => {
      // 清理事件监听器和图表实例
      const charts = [
        { ref: tempChartRef, name: 'tempChart' },
        { ref: vibrationChartRef, name: 'vibrationChart' },
        { ref: faultChartRef, name: 'faultChart' },
        { ref: deviceHealthChartRef, name: 'deviceHealthChart' },
        { ref: regionMapChartRef, name: 'regionMapChart' },
        { ref: alarmTrendChartRef, name: 'alarmTrendChart' }
      ];

      charts.forEach(chart => {
        if (chart.ref.current) {
          try {
            // 销毁图表实例
            echarts.getInstanceByDom(chart.ref.current)?.dispose();
          } catch (error) {
            console.error(`Error disposing ${chart.name}:`, error);
          }
        }
      });
    };
  }, [loading, performance]);

  // 渲染预警信息列表
  const renderWarningList = () => {
    return (
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <AlertOutlined style={{ marginRight: 8, color: '#FF4D4F' }} />
            <span>实时预警信息</span>
          </div>
        }
        extra={<Button type="link" onClick={() => navigate('/alarms')}>查看全部</Button>}
        bodyStyle={{ padding: '12px 24px', height: '300px', overflow: 'auto' }}
      >
        <List
          itemLayout="horizontal"
          dataSource={warningList}
          renderItem={item => (
            <List.Item
              actions={[
                <Button size="small" type="primary" onClick={() => navigate(`/device-detail/${item.id}`)}>
                  处理
                </Button>
              ]}
            >
              <List.Item.Meta
                avatar={
                  <Avatar
                    style={{
                      backgroundColor:
                        item.level === 'critical' ? '#FF4D4F' :
                          item.level === 'warning' ? '#FAAD14' : '#52C41A'
                    }}
                    icon={item.level === 'critical' ? <ExclamationCircleOutlined /> : <WarningOutlined />}
                  />
                }
                title={
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ marginRight: 8 }}>{item.deviceName}</span>
                    <Tag
                      color={item.level === 'critical' ? 'error' : item.level === 'warning' ? 'warning' : 'success'}
                    >
                      {item.level === 'critical' ? '严重' : item.level === 'warning' ? '警告' : '提示'}
                    </Tag>
                  </div>
                }
                description={
                  <div>
                    <div>{item.type} - 当前值: {item.value} (阈值: {item.threshold})</div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                      <ClockCircleOutlined style={{ marginRight: 4 }} />
                      {item.time}
                    </div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    );
  };

  return (
    <Spin spinning={refreshing} tip="刷新中...">
      <div style={{ padding: '24px', background: '#f0f2f5', minHeight: 'calc(100vh - 64px)' }}>
        {/* 页面标题和工具栏 */}
        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <DashboardOutlined style={{ fontSize: 24, marginRight: 12, color: '#1890FF' }} />
            <Title level={3} style={{ margin: 0 }}>系统监控中心</Title>
          </div>
          <Space>
            <Select
              defaultValue="today"
              style={{ width: 120 }}
              onChange={handleTimeRangeChange}
              dropdownMatchSelectWidth={false}
              prefix={<CalendarOutlined />}
            >
              <Option value="today">今日</Option>
              <Option value="week">本周</Option>
              <Option value="month">本月</Option>
              <Option value="quarter">本季度</Option>
            </Select>
            <Select
              defaultValue="all"
              style={{ width: 120 }}
              onChange={(value) => setFilterType(value)}
              dropdownMatchSelectWidth={false}
            >
              <Option value="all">全部设备</Option>
              <Option value="line1">生产线1</Option>
              <Option value="line2">生产线2</Option>
              <Option value="line3">生产线3</Option>
            </Select>
            <Tooltip title="刷新数据">
              <Button
                type="primary"
                icon={<ReloadOutlined />}
                onClick={refreshData}
                loading={refreshing}
              />
            </Tooltip>
            <Tooltip title="设置">
              <Button
                icon={<SettingOutlined />}
                onClick={() => navigate('/settings')}
              />
            </Tooltip>
          </Space>
        </div>

        {/* 导航标签页 */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          tabBarStyle={{ marginBottom: 16 }}
          type="card"
        >
          <TabPane
            tab={
              <span>
                <DashboardOutlined />
                概览
              </span>
            }
            key="overview"
          >
            {/* 设备状态概览卡片 */}
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={24} lg={24} xl={24}>
                <Card
                  bodyStyle={{ padding: '24px' }}
                  className="dashboard-card"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <DesktopOutlined style={{ marginRight: 8, color: '#1890FF' }} />
                      <span>设备状态概览</span>
                    </div>
                  }
                >
                  <Row gutter={[24, 24]}>
                    <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                      <Card bordered={false} className="stat-card" bodyStyle={{ padding: '20px' }}>
                        <Statistic
                          title={<div style={{ fontSize: '16px', color: '#666' }}>设备总数</div>}
                          value={stats.totalDevices}
                          prefix={<DesktopOutlined style={{ color: '#1890FF' }} />}
                          valueStyle={{ color: '#1890FF', fontSize: '28px' }}
                        />
                        <div style={{ marginTop: '10px', fontSize: '14px', color: '#999' }}>
                          较上月 <span style={{ color: '#52C41A' }}><ArrowUpOutlined /> 5.2%</span>
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                      <Card bordered={false} className="stat-card" bodyStyle={{ padding: '20px' }}>
                        <Statistic
                          title={<div style={{ fontSize: '16px', color: '#666' }}>在线设备</div>}
                          value={stats.onlineDevices}
                          prefix={<CheckCircleOutlined style={{ color: '#52C41A' }} />}
                          valueStyle={{ color: '#52C41A', fontSize: '28px' }}
                        />
                        <div style={{ marginTop: '10px', fontSize: '14px', color: '#999' }}>
                          在线率 <span style={{ color: '#52C41A' }}>{Math.round((stats.onlineDevices / stats.totalDevices) * 100)}%</span>
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                      <Card bordered={false} className="stat-card" bodyStyle={{ padding: '20px' }}>
                        <Statistic
                          title={<div style={{ fontSize: '16px', color: '#666' }}>故障设备</div>}
                          value={stats.warningDevices}
                          prefix={<WarningOutlined style={{ color: '#FF4D4F' }} />}
                          valueStyle={{ color: '#FF4D4F', fontSize: '28px' }}
                        />
                        <div style={{ marginTop: '10px', fontSize: '14px', color: '#999' }}>
                          故障率 <span style={{ color: '#FF4D4F' }}>{Math.round((stats.warningDevices / stats.totalDevices) * 100)}%</span>
                        </div>
                      </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                      <Card bordered={false} className="stat-card" bodyStyle={{ padding: '20px' }}>
                        <Statistic
                          title={<div style={{ fontSize: '16px', color: '#666' }}>预测准确率</div>}
                          value={stats.predictionAccuracy}
                          suffix="%"
                          precision={1}
                          prefix={<ThunderboltOutlined style={{ color: '#722ED1' }} />}
                          valueStyle={{ color: '#722ED1', fontSize: '28px' }}
                        />
                        <div style={{ marginTop: '10px', fontSize: '14px', color: '#999' }}>
                          较上月 <span style={{ color: '#52C41A' }}><ArrowUpOutlined /> 1.8%</span>
                        </div>
                      </Card>
                    </Col>
                  </Row>
                  <Divider style={{ margin: '24px 0 16px' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <Text strong>设备运行状态</Text>
                      <Text type="secondary" style={{ marginLeft: 8 }}>({Math.round((stats.onlineDevices / stats.totalDevices) * 100)}% 在线)</Text>
                    </div>
                    <Text type="secondary">{stats.onlineDevices}/{stats.totalDevices}</Text>
                  </div>
                  <Progress
                    percent={Math.round((stats.onlineDevices / stats.totalDevices) * 100)}
                    status="active"
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                    style={{ marginTop: 8 }}
                  />
                </Card>
              </Col>
            </Row>

            {/* 图表区域 - 第一行 */}
            <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                <Card
                  className="dashboard-card"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <PieChartOutlined style={{ marginRight: 8, color: '#1890FF' }} />
                      <span>设备健康状态分布</span>
                    </div>
                  }
                  extra={<Button type="link" size="small" onClick={() => navigate('/devices')}>查看详情</Button>}
                  bodyStyle={{ padding: '12px', height: '360px' }}
                >
                  <div ref={deviceHealthChartRef} style={{ height: '320px', width: '100%' }} />
                </Card>
              </Col>
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                <Card
                  className="dashboard-card"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <AreaChartOutlined style={{ marginRight: 8, color: '#FF4D4F' }} />
                      <span>告警趋势</span>
                    </div>
                  }
                  extra={<Button type="link" size="small" onClick={() => navigate('/alarms')}>查看详情</Button>}
                  bodyStyle={{ padding: '12px', height: '360px' }}
                >
                  <div ref={alarmTrendChartRef} style={{ height: '320px', width: '100%' }} />
                </Card>
              </Col>
            </Row>

            {/* 图表区域 - 第二行 */}
            <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                <Card
                  className="dashboard-card"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <EnvironmentOutlined style={{ marginRight: 8, color: '#1890FF' }} />
                      <span>区域设备分布</span>
                    </div>
                  }
                  extra={<Button type="link" size="small" onClick={() => navigate('/regions')}>查看详情</Button>}
                  bodyStyle={{ padding: '12px', height: '360px' }}
                >
                  <div ref={regionMapChartRef} style={{ height: '320px', width: '100%' }} />
                </Card>
              </Col>
              <Col xs={24} sm={24} md={12} lg={12} xl={12}>
                {renderWarningList()}
              </Col>
            </Row>

            {/* 图表区域 - 第三行 */}
            <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
              <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                <Card
                  className="dashboard-card"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <LineChartOutlined style={{ marginRight: 8, color: '#1890FF' }} />
                      <span>设备温度趋势</span>
                    </div>
                  }
                  bodyStyle={{ padding: '12px', height: '360px' }}
                >
                  <div ref={tempChartRef} style={{ height: '320px', width: '100%' }} />
                </Card>
              </Col>
              <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                <Card
                  className="dashboard-card"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <LineChartOutlined style={{ marginRight: 8, color: '#FAAD14' }} />
                      <span>设备振动趋势</span>
                    </div>
                  }
                  bodyStyle={{ padding: '12px', height: '360px' }}
                >
                  <div ref={vibrationChartRef} style={{ height: '320px', width: '100%' }} />
                </Card>
              </Col>
              <Col xs={24} sm={24} md={8} lg={8} xl={8}>
                <Card
                  className="dashboard-card"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <BarChartOutlined style={{ marginRight: 8, color: '#FF4D4F' }} />
                      <span>故障次数统计</span>
                    </div>
                  }
                  bodyStyle={{ padding: '12px', height: '360px' }}
                >
                  <div ref={faultChartRef} style={{ height: '320px', width: '100%' }} />
                </Card>
              </Col>
            </Row>
          </TabPane>
          <TabPane
            tab={
              <span>
                <DesktopOutlined />
                设备管理
              </span>
            }
            key="devices"
          >
            <div style={{ textAlign: 'center', padding: '100px 0' }}>
              <Title level={4}>设备管理功能正在开发中...</Title>
              <Button type="primary" style={{ marginTop: 16 }} onClick={() => setActiveTab('overview')}>返回概览</Button>
            </div>
          </TabPane>
          <TabPane
            tab={
              <span>
                <AlertOutlined />
                告警管理
              </span>
            }
            key="alarms"
          >
            <div style={{ textAlign: 'center', padding: '100px 0' }}>
              <Title level={4}>告警管理功能正在开发中...</Title>
              <Button type="primary" style={{ marginTop: 16 }} onClick={() => setActiveTab('overview')}>返回概览</Button>
            </div>
          </TabPane>
        </Tabs>

        {/* 添加自定义样式 */}
        <style jsx="true">{`
          .stat-card {
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
            transition: all 0.3s;
          }
          .stat-card:hover {
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
            transform: translateY(-2px);
          }
          .dashboard-card {
            border-radius: 8px;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
            transition: all 0.3s;
          }
          .dashboard-card:hover {
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
        `}</style>
      </div>
    </Spin>
  );

}

export default Dashboard;