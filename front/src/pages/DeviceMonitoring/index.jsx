import { useState, useEffect, useRef } from 'react';
import {
  Row,
  Col,
  Card,
  Table,
  Tag,
  Button,
  Dropdown,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Tabs,
  Spin,
  Typography,
  Divider
} from 'antd';
import {
  ReloadOutlined,
  DownloadOutlined,
  FilterOutlined,
  SearchOutlined,
  ToolOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import * as echarts from 'echarts';
import * as THREE from 'three';
import { mockDeviceList, mockDeviceDetail } from './data.js';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const DeviceMonitoring = () => {
  const [deviceList, setDeviceList] = useState(mockDeviceList);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceDetail, setDeviceDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState('1h');
  const [maintenanceVisible, setMaintenanceVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const temperatureChartRef = useRef(null);
  const vibrationChartRef = useRef(null);
  const modelContainerRef = useRef(null);

  // 3D模型渲染相关变量
  const [scene, setScene] = useState(null);
  const [camera, setCamera] = useState(null);
  const [renderer, setRenderer] = useState(null);

  // 页面加载时默认选中第一个设备
  useEffect(() => {
    if (deviceList.length > 0 && !selectedDevice) {
      setSelectedDevice(deviceList[0]);
      setDeviceDetail(mockDeviceDetail);
    }
  }, [deviceList, selectedDevice]);

  // 修改设备选择处理函数
  const handleDeviceSelect = (device) => {
    setSelectedDevice(device);
    setDeviceDetail(mockDeviceDetail); // 使用静态数据
    setDetailModalVisible(true);
  };

  // 初始化图表
  useEffect(() => {
    if (!loading && deviceDetail && temperatureChartRef.current && vibrationChartRef.current) {
      // 温度图表
      const tempChart = echarts.init(temperatureChartRef.current);
      tempChart.setOption({
        title: {
          text: '设备温度实时监控',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: '{b}<br />{a}: {c}°C'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: deviceDetail.metrics.temperature.history.map(item => item.time)
        },
        yAxis: {
          type: 'value',
          name: '温度 (°C)',
          axisLabel: {
            formatter: '{value} °C'
          }
        },
        series: [
          {
            name: '温度',
            type: 'line',
            smooth: true,
            data: deviceDetail.metrics.temperature.history.map(item => item.value),
            markPoint: {
              data: [
                { type: 'max', name: '最高温度' },
                { type: 'min', name: '最低温度' }
              ]
            },
            markLine: {
              data: [
                { type: 'average', name: '平均温度' },
                {
                  yAxis: deviceDetail.metrics.temperature.warning,
                  lineStyle: { color: '#FF4D4F' },
                  label: { formatter: '警戒线: ' + deviceDetail.metrics.temperature.warning + '°C', position: 'end' }
                }
              ]
            },
            lineStyle: {
              width: 3,
              color: '#0A1F3C'
            },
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
            }
          }
        ]
      });

      // 振动图表
      const vibrationChart = echarts.init(vibrationChartRef.current);
      vibrationChart.setOption({
        title: {
          text: '设备振动实时监控',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: '{b}<br />{a}: {c} m/s²'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: deviceDetail.metrics.vibration.history.map(item => item.time)
        },
        yAxis: {
          type: 'value',
          name: '振动 (m/s²)',
          axisLabel: {
            formatter: '{value} m/s²'
          }
        },
        series: [
          {
            name: '振动',
            type: 'line',
            smooth: true,
            data: deviceDetail.metrics.vibration.history.map(item => item.value),
            markPoint: {
              data: [
                { type: 'max', name: '最大振动' },
                { type: 'min', name: '最小振动' }
              ]
            },
            markLine: {
              data: [
                { type: 'average', name: '平均振动' },
                {
                  yAxis: deviceDetail.metrics.vibration.warning,
                  lineStyle: { color: '#FAAD14' },
                  label: { formatter: '警戒线: ' + deviceDetail.metrics.vibration.warning + ' m/s²', position: 'end' }
                }
              ]
            },
            lineStyle: {
              width: 3,
              color: '#FAAD14'
            },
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
            }
          }
        ]
      });

      // 窗口大小调整时重绘图表
      const handleResize = () => {
        tempChart.resize();
        vibrationChart.resize();
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        tempChart.dispose();
        vibrationChart.dispose();
      };
    }
  }, [loading, deviceDetail]);

  // 初始化3D模型
  useEffect(() => {
    if (modelContainerRef.current && !loading && deviceDetail) {
      // 初始化Three.js场景
      const initThreeJs = () => {
        // 创建场景
        const newScene = new THREE.Scene();
        newScene.background = new THREE.Color(0xf0f2f5);

        // 创建相机
        const newCamera = new THREE.PerspectiveCamera(
          75,
          modelContainerRef.current.clientWidth / modelContainerRef.current.clientHeight,
          0.1,
          1000
        );
        newCamera.position.z = 5;

        // 创建渲染器
        const newRenderer = new THREE.WebGLRenderer({ antialias: true });
        newRenderer.setSize(
          modelContainerRef.current.clientWidth,
          modelContainerRef.current.clientHeight
        );

        // 清除现有内容并添加渲染器
        while (modelContainerRef.current.firstChild) {
          modelContainerRef.current.removeChild(modelContainerRef.current.firstChild);
        }
        modelContainerRef.current.appendChild(newRenderer.domElement);

        // 添加光源
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        newScene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(1, 1, 1);
        newScene.add(directionalLight);

        // 创建简单的设备模型（立方体）
        const geometry = new THREE.BoxGeometry(2, 1, 1);
        const material = new THREE.MeshStandardMaterial({
          color: deviceDetail.status === 'normal' ? 0x52c41a :
            deviceDetail.status === 'warning' ? 0xfaad14 : 0xff4d4f
        });
        const cube = new THREE.Mesh(geometry, material);
        newScene.add(cube);

        // 添加传感器点位
        const sensorGeometry = new THREE.SphereGeometry(0.1, 32, 32);
        const sensorMaterial = new THREE.MeshStandardMaterial({ color: 0x1890ff });

        // 温度传感器
        const tempSensor = new THREE.Mesh(sensorGeometry, sensorMaterial);
        tempSensor.position.set(1, 0.5, 0.5);
        newScene.add(tempSensor);

        // 振动传感器
        const vibrationSensor = new THREE.Mesh(sensorGeometry, sensorMaterial);
        vibrationSensor.position.set(-1, 0.5, 0.5);
        newScene.add(vibrationSensor);

        // 动画函数
        const animate = function () {
          requestAnimationFrame(animate);

          cube.rotation.y += 0.01;

          newRenderer.render(newScene, newCamera);
        };

        animate();

        // 存储Three.js对象以便清理
        setScene(newScene);
        setCamera(newCamera);
        setRenderer(newRenderer);

        // 处理窗口大小变化
        const handleResize = () => {
          newCamera.aspect = modelContainerRef.current.clientWidth / modelContainerRef.current.clientHeight;
          newCamera.updateProjectionMatrix();
          newRenderer.setSize(
            modelContainerRef.current.clientWidth,
            modelContainerRef.current.clientHeight
          );
        };

        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
        };
      };

      initThreeJs();
    }

    return () => {
      if (renderer) {
        renderer.dispose();
      }
    };
  }, [deviceDetail, loading]);

  // 表格列定义
  const columns = [
    {
      title: '设备ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <a onClick={() => handleDeviceSelect(record)}>{text}</a>
      ),
    },
    {
      title: '生产线',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        let color = '';
        let text = '';

        switch (status) {
          case 'normal':
            color = 'success';
            text = '正常';
            break;
          case 'warning':
            color = 'warning';
            text = '预警';
            break;
          case 'fault':
            color = 'error';
            text = '故障';
            break;
          default:
            color = 'default';
            text = '未知';
        }

        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '上次维护',
      dataIndex: 'lastMaintenance',
      key: 'lastMaintenance',
      sorter: (a, b) => new Date(a.lastMaintenance) - new Date(b.lastMaintenance),
    },
  ];

  // 处理维护建议
  const handleMaintenance = () => {
    setMaintenanceVisible(true);
  };

  // 处理时间范围变更
  const handleTimeRangeChange = (value) => {
    setTimeRange(value);
  };

  // 处理数据导出
  const handleExportData = () => {
    Modal.info({
      title: '导出数据',
      content: '数据导出功能正在开发中...',
    });
  };

  // 渲染详情面板
  const renderDetailPanel = () => {
    if (!deviceDetail) {
      return <Spin tip="加载中..." />;
    }

    return (
      <Card title={`设备详情: ${deviceDetail.name}`} bordered={false}>
        <Tabs
          defaultActiveKey="realtime"
          items={[
            {
              key: 'realtime',
              label: '实时数据',
              children: (
                <div>
                  <Row gutter={[16, 16]}>
                    <Col span={24}>
                      <div ref={modelContainerRef} style={{ height: 300, width: '100%', marginBottom: 16 }} />
                    </Col>
                  </Row>
                  <Row gutter={[16, 16]}>
                    <Col span={24}>
                      <Space style={{ marginBottom: 16 }}>
                        <Text>时间范围:</Text>
                        <Select
                          value={timeRange}
                          onChange={handleTimeRangeChange}
                          style={{ width: 120 }}
                        >
                          <Option value="1h">1小时</Option>
                          <Option value="24h">24小时</Option>
                          <Option value="7d">7天</Option>
                        </Select>
                        <Button
                          type="primary"
                          icon={<ReloadOutlined />}
                          onClick={() => {
                            setDeviceDetail(mockDeviceDetail);
                          }}
                        >
                          刷新数据
                        </Button>
                      </Space>
                    </Col>
                  </Row>
                  <Row gutter={[16, 16]}>
                    <Col span={12}>
                      <div ref={temperatureChartRef} style={{ height: 300, width: '100%' }} />
                    </Col>
                    <Col span={12}>
                      <div ref={vibrationChartRef} style={{ height: 300, width: '100%' }} />
                    </Col>
                  </Row>
                  <Divider />
                  <Row gutter={[16, 16]}>
                    <Col span={24} style={{ textAlign: 'center' }}>
                      <Space>
                        <Button
                          type="primary"
                          icon={<ToolOutlined />}
                          onClick={handleMaintenance}
                          danger={deviceDetail.status === 'fault'}
                        >
                          立即维护
                        </Button>
                        <Button icon={<DownloadOutlined />} onClick={handleExportData}>
                          导出数据
                        </Button>
                      </Space>
                    </Col>
                  </Row>
                </div>
              ),
            },
            {
              key: 'info',
              label: '设备信息',
              children: (
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card title="基本信息" bordered={false}>
                      <p><strong>设备ID:</strong> {deviceDetail.id}</p>
                      <p><strong>设备名称:</strong> {deviceDetail.name}</p>
                      <p><strong>设备型号:</strong> {deviceDetail.model}</p>
                      <p><strong>生产商:</strong> {deviceDetail.manufacturer}</p>
                      <p><strong>安装日期:</strong> {deviceDetail.installationDate}</p>
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card title="运行信息" bordered={false}>
                      <p><strong>运行时间:</strong> {deviceDetail.metrics.power.history.length} 小时</p>
                      <p><strong>维护周期:</strong> {deviceDetail.nextMaintenance}</p>
                      <p><strong>上次维护:</strong> {deviceDetail.lastMaintenance}</p>
                      <p><strong>故障次数:</strong> {deviceDetail.alarms.length} 次</p>
                      <p><strong>预计剩余寿命:</strong> {deviceDetail.metrics.efficiency.history.length} 天</p>
                    </Card>
                  </Col>
                </Row>
              ),
            },
            {
              key: 'maintenance',
              label: '维护记录',
              children: (
                <Table
                  dataSource={deviceDetail.maintenanceHistory}
                  columns={[
                    { title: '维护日期', dataIndex: 'date', key: 'date' },
                    { title: '维护类型', dataIndex: 'type', key: 'type' },
                    { title: '维护人员', dataIndex: 'operator', key: 'operator' },
                    { title: '维护内容', dataIndex: 'description', key: 'description' },
                    { title: '维护结果', dataIndex: 'result', key: 'result' },
                  ]}
                  pagination={{ pageSize: 5 }}
                />
              ),
            },
          ]}
        />
      </Card>
    );
  };

  return (
    <div style={{ padding: 16 }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Title level={3}>设备监控</Title>
            <Space>
              <Input.Search
                placeholder="搜索设备"
                style={{ width: 200 }}
                onSearch={(value) => console.log('搜索:', value)}
              />
              <Dropdown
                menu={{
                  items: [
                    { key: '1', label: '按温度排序' },
                    { key: '2', label: '按振动排序' },
                    { key: '3', label: '按状态排序' },
                  ],
                }}
              >
                <Button icon={<FilterOutlined />}>
                  筛选
                </Button>
              </Dropdown>
            </Space>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="设备列表" bordered={false}>
            <Table
              dataSource={deviceList}
              columns={columns}
              rowKey="id"
              size="small"
              pagination={{ pageSize: 10 }}
              rowClassName={(record) => record.id === selectedDevice ? 'ant-table-row-selected' : ''}
              onRow={(record) => ({
                onClick: () => handleDeviceSelect(record),
              })}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title="设备详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width="80vw"
        style={{ height: '80vh' }}
        bodyStyle={{
          overflow: 'auto',
          height: 'calc(70vh - 108px)',
          padding: '16px 24px'
        }}
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Spin />
          </div>
        ) : (
          renderDetailPanel()
        )}
      </Modal>

      <Modal
        title="设备维护"
        open={maintenanceVisible}
        onCancel={() => setMaintenanceVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setMaintenanceVisible(false)}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={() => {
            setMaintenanceVisible(false);
            Modal.success({
              title: '维护成功',
              content: '设备维护计划已创建，将安排工程师进行处理。',
            });
          }}>
            确认维护
          </Button>,
        ]}
      >
        <Form layout="vertical">
          <Form.Item label="设备ID" name="deviceId" initialValue={selectedDevice?.id}>
            <Input disabled />
          </Form.Item>
          <Form.Item label="设备名称" name="deviceName" initialValue={deviceDetail?.name}>
            <Input disabled />
          </Form.Item>
          <Form.Item label="维护类型" name="maintenanceType" rules={[{ required: true }]}>
            <Select>
              <Option value="scheduled">定期维护</Option>
              <Option value="emergency">紧急维护</Option>
              <Option value="preventive">预防性维护</Option>
            </Select>
          </Form.Item>
          <Form.Item label="维护描述" name="description" rules={[{ required: true }]}>
            <Input.TextArea rows={4} placeholder="请输入维护内容描述" />
          </Form.Item>
          <Form.Item label="预计时间" name="estimatedTime" rules={[{ required: true }]}>
            <Select>
              <Option value="1">1小时</Option>
              <Option value="2">2小时</Option>
              <Option value="4">4小时</Option>
              <Option value="8">8小时</Option>
            </Select>
          </Form.Item>
          <Form.Item label="维护人员" name="operator" rules={[{ required: true }]}>
            <Select>
              <Option value="engineer1">工程师A</Option>
              <Option value="engineer2">工程师B</Option>
              <Option value="engineer3">工程师C</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DeviceMonitoring; 