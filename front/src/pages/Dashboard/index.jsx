import { useState, useEffect, useRef } from 'react';
import { Row, Col, Card, Statistic, Progress, Badge, Select, Typography, Spin, Button } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  DesktopOutlined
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

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(mockDashboardStats);
  const [performance, setPerformance] = useState(mockDevicePerformance);
  const [alarmStats, setAlarmStats] = useState(mockAlarmStatistics);
  const [warningList, setWarningList] = useState(mockWarningList);
  const [regionalData, setRegionalData] = useState(mockRegionalDeviceData);
  const [mapData, setMapData] = useState([]);
  const [filterType, setFilterType] = useState('all');

  const tempChartRef = useRef(null);
  const vibrationChartRef = useRef(null);
  const faultChartRef = useRef(null);
  const mapChartRef = useRef(null);

  // 初始化图表
  useEffect(() => {
    setLoading(false);
    if (!loading && Object.keys(performance).length > 0) {
      // 温度趋势图
      if (tempChartRef.current) {
        const tempChart = echarts.init(tempChartRef.current);
        tempChart.setOption({
          title: {
            text: '设备温度趋势',
            left: 'center'
          },
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            data: performance.categories
          },
          yAxis: {
            type: 'value',
            name: '温度 (°C)'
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
                    { offset: 0, color: 'rgba(10, 31, 60, 0.3)' },
                    { offset: 1, color: 'rgba(10, 31, 60, 0.1)' }
                  ]
                }
              },
              itemStyle: {
                color: '#0A1F3C'
              },
              lineStyle: {
                width: 3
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
            left: 'center'
          },
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            data: performance.categories
          },
          yAxis: {
            type: 'value',
            name: '振动 (m/s²)'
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
                    { offset: 0, color: 'rgba(250, 173, 20, 0.3)' },
                    { offset: 1, color: 'rgba(250, 173, 20, 0.1)' }
                  ]
                }
              },
              itemStyle: {
                color: '#FAAD14'
              },
              lineStyle: {
                width: 3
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
            left: 'center'
          },
          tooltip: {
            trigger: 'item'
          },
          xAxis: {
            type: 'category',
            data: performance.categories
          },
          yAxis: {
            type: 'value',
            name: '故障次数'
          },
          series: [
            {
              name: '故障次数',
              type: 'bar',
              data: performance.data.map(item => item.value),
              itemStyle: {
                color: function (params) {
                  const colorList = ['#FF4D4F', '#FAAD14', '#52C41A', '#1890FF', '#722ED1'];
                  return colorList[params.dataIndex % colorList.length];
                }
              }
            }
          ]
        });

        window.addEventListener('resize', () => {
          faultChart.resize();
        });
      }

      // 设备分布地图
      if (mapChartRef.current) {
        // 修正数据格式
        const mapData = regionalData.map(item => ({
          name: item.region,
          value: item.total
        }));
        const mapChart = echarts.init(mapChartRef.current);
        mapChart.setOption({
          title: {
            text: '设备分布地图',
            left: 'center'
          },
          tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} (设备数量)'
          },
          visualMap: {
            min: 0,
            max: 50,
            left: 'left',
            top: 'bottom',
            text: ['高', '低'],
            inRange: {
              color: ['#e0f7fa', '#4fc3f7', '#0288d1']
            }
          },
          series: [
            {
              name: '设备数量',
              type: 'scatter',
              coordinateSystem: 'geo',
              data: mapData,
              symbolSize: function (val) {
                return val[1] * 5;
              },
              itemStyle: {
                color: function (params) {
                  const value = params.data.value;
                  if (value > 40) return '#FF4D4F';
                  if (value > 20) return '#FAAD14';
                  return '#52C41A';
                }
              }
            }
          ]
        });
        window.addEventListener('resize', () => {
          mapChart.resize();
        });
      }
    }

    return () => {
      window.removeEventListener('resize', () => { });
    };
  }, [loading, performance]);

  // 过滤设备数据
  const handleFilterChange = (value) => {
    setFilterType(value);
    // 实现过滤逻辑
  };

  // 渲染设备状态卡片
  const renderDeviceStatusCard = () => {
    return (
      <Card title="设备状态概览" variant="outlined">
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Statistic
              title="设备总数"
              value={stats.totalDevices || 0}
              prefix={<DesktopOutlined />}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="在线设备"
              value={stats.onlineDevices || 0}
              valueStyle={{ color: '#52C41A' }}
              prefix={<CheckCircleOutlined />}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="故障设备"
              value={stats.warningDevices || 0}
              valueStyle={{ color: '#FF4D4F' }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Col>
        </Row>
        <Row style={{ marginTop: 16 }}>
          <Col span={24}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>设备运行状态</span>
              <span>{Math.round((stats.onlineDevices || 0) / (stats.totalDevices || 1) * 100)}%</span>
            </div>
            <Progress
              percent={Math.round((stats.onlineDevices || 0) / (stats.totalDevices || 1) * 100)}
              status="active"
            />
          </Col>
        </Row>
      </Card>
    );
  };

  // 渲染关键指标卡片
  const renderKeyMetricsCards = () => {
    return (
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card variant="outlined">
            <Statistic
              title="平均温度"
              value={performance.data.find(item => item.name === '正常运行')?.value || 0}
              precision={1}
              valueStyle={{ color: performance.data.find(item => item.name === '正常运行')?.value > 80 ? '#FF4D4F' : '#0A1F3C' }}
              suffix="°C"
            />
            <div style={{ marginTop: 8 }}>
              {performance.data.find(item => item.name === '正常运行')?.value > 80 ? (
                <Text type="danger"><ArrowUpOutlined /> {Math.abs(performance.data.find(item => item.name === '正常运行')?.value - 80)}°C 较昨日</Text>
              ) : (
                <Text type="success"><ArrowDownOutlined /> {Math.abs(performance.data.find(item => item.name === '正常运行')?.value - 80)}°C 较昨日</Text>
              )}
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card variant="outlined">
            <Statistic
              title="平均振动"
              value={performance.data.find(item => item.name === '正常运行')?.value || 0}
              precision={2}
              valueStyle={{ color: performance.data.find(item => item.name === '正常运行')?.value > 15 ? '#FAAD14' : '#0A1F3C' }}
              suffix="m/s²"
            />
            <div style={{ marginTop: 8 }}>
              {performance.data.find(item => item.name === '正常运行')?.value > 15 ? (
                <Text type="danger"><ArrowUpOutlined /> {Math.abs(performance.data.find(item => item.name === '正常运行')?.value - 15)}m/s² 较昨日</Text>
              ) : (
                <Text type="success"><ArrowDownOutlined /> {Math.abs(performance.data.find(item => item.name === '正常运行')?.value - 15)}m/s² 较昨日</Text>
              )}
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card variant="outlined">
            <Statistic
              title="设备在线率"
              value={performance.data.find(item => item.name === '正常运行')?.value || 0}
              precision={1}
              valueStyle={{ color: '#52C41A' }}
              suffix="%"
            />
            <Progress
              percent={performance.data.find(item => item.name === '正常运行')?.value || 0}
              size="small"
              status={performance.data.find(item => item.name === '正常运行')?.value > 90 ? "success" : "active"}
              style={{ marginTop: 8 }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card variant="outlined">
            <Statistic
              title="故障率"
              value={performance.data.find(item => item.name === '需要维护')?.value || 0}
              precision={1}
              valueStyle={{ color: performance.data.find(item => item.name === '需要维护')?.value > 5 ? '#FF4D4F' : '#0A1F3C' }}
              suffix="%"
            />
            <Progress
              percent={performance.data.find(item => item.name === '需要维护')?.value || 0}
              size="small"
              status={performance.data.find(item => item.name === '需要维护')?.value < 5 ? "success" : "exception"}
              style={{ marginTop: 8 }}
            />
          </Card>
        </Col>
      </Row>
    );
  };

  // 渲染告警列表
  const renderWarningList = () => {
    return (
      <Card
        title="故障预警"
        variant="outlined"
        extra={<SyncOutlined onClick={() => console.log('刷新数据')} />}
      >
        <div style={{
          height: '80px',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          position: 'relative'
        }}>
          <div
            style={{
              animation: 'marquee 20s linear infinite',
              position: 'absolute',
              width: '100%'
            }}
          >
            {warningList.map((warning, index) => (
              <Badge
                key={index}
                status={warning.level === 'critical' ? 'error' : warning.level === 'warning' ? 'warning' : 'success'}
                text={
                  <span style={{ marginRight: 24 }}>
                    设备ID: {warning.id} |
                    故障类型: {warning.type} |
                    预警等级: {warning.level === 'critical' ? '高' : warning.level === 'warning' ? '中' : '低'} |
                    时间: {warning.time}
                  </span>
                }
              />
            ))}
          </div>
        </div>
        <style>
          {`
            @keyframes marquee {
              0% { transform: translateX(100%); }
              100% { transform: translateX(-100%); }
            }
          `}
        </style>
      </Card>
    );
  };

  return (
    <Spin spinning={loading} tip="加载中...">
      <div style={{ padding: 16 }}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Title level={3}>系统概览</Title>
              <div>
                <Select
                  defaultValue="all"
                  style={{ width: 120, marginRight: 8 }}
                  onChange={handleFilterChange}
                >
                  <Option value="all">全部设备</Option>
                  <Option value="line1">生产线1</Option>
                  <Option value="line2">生产线2</Option>
                  <Option value="line3">生产线3</Option>
                </Select>
                <Button type="primary" onClick={() => navigate('/device-monitoring')}>
                  查看详情
                </Button>
              </div>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col span={8}>
            {renderDeviceStatusCard()}
          </Col>
          <Col span={16}>
            <div ref={mapChartRef} style={{ height: 300, width: '100%' }} />
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={24}>
            {renderKeyMetricsCards()}
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={12}>
            <div ref={tempChartRef} style={{ height: 300, width: '100%' }} />
          </Col>
          <Col span={12}>
            <div ref={vibrationChartRef} style={{ height: 300, width: '100%' }} />
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={24}>
            <div ref={faultChartRef} style={{ height: 300, width: '100%' }} />
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={24}>
            {renderWarningList()}
          </Col>
        </Row>
      </div>
    </Spin>
  );
};

export default Dashboard; 