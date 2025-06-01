import { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Table,
  Tag,
  Button,
  Space,
  Tabs,
  Typography,
  Spin,
  Steps,
  Collapse,
  Descriptions,
  Alert,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  message,
  Divider,
  Timeline,
  Badge
} from 'antd';
import {
  ToolOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  FilePdfOutlined,
  MailOutlined,
  MessageOutlined,
  BellOutlined,
  FilterOutlined,
  SearchOutlined,
  ClockCircleOutlined,
  InfoCircleOutlined,
  DownloadOutlined
} from '@ant-design/icons';
import { mockMaintenanceSuggestions, mockMaintenanceHistory, mockMaintenanceDetail } from './data.js';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;
const { Step } = Steps;

const MaintenanceSuggestions = () => {
  const [suggestions, setSuggestions] = useState(mockMaintenanceSuggestions);
  const [maintenanceHistory, setMaintenanceHistory] = useState(mockMaintenanceHistory);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [maintenanceDetail, setMaintenanceDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, []);

  // 修改建议选择处理函数
  const handleSuggestionSelect = (suggestion) => {
    setSelectedSuggestion(suggestion);
    setMaintenanceDetail(mockMaintenanceDetail); // 使用静态数据
    setIsDetailModalVisible(true);
  };

  // Modal关闭处理函数
  const handleModalClose = () => {
    setIsDetailModalVisible(false);
  };

  // 表格列定义
  const suggestionColumns = [
    {
      title: '设备ID',
      dataIndex: 'deviceId',
      key: 'deviceId',
      width: 100,
    },
    {
      title: '设备名称',
      dataIndex: 'deviceName',
      key: 'deviceName',
      width: 150,
    },
    {
      title: '预测故障类型',
      dataIndex: 'faultType',
      key: 'faultType',
      width: 150,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority) => {
        let color = '';
        let text = '';

        switch (priority) {
          case 'high':
            color = 'error';
            text = '高';
            break;
          case 'medium':
            color = 'warning';
            text = '中';
            break;
          case 'low':
            color = 'success';
            text = '低';
            break;
          default:
            color = 'default';
            text = '未知';
        }

        return <Tag color={color}>{text}</Tag>;
      },
      filters: [
        { text: '高', value: 'high' },
        { text: '中', value: 'medium' },
        { text: '低', value: 'low' },
      ],
      onFilter: (value, record) => record.priority === value,
    },
    {
      title: '预测故障时间',
      dataIndex: 'predictedTime',
      key: 'predictedTime',
      width: 150,
      render: (text) => {
        const date = new Date(text);
        const now = new Date();
        const diffDays = Math.ceil((date - now) / (1000 * 60 * 60 * 24));

        return (
          <span>
            {text}
            {diffDays > 0 ? (
              <Tag color="success" style={{ marginLeft: 8 }}>
                剩余 {diffDays} 天
              </Tag>
            ) : (
              <Tag color="error" style={{ marginLeft: 8 }}>
                已逾期 {Math.abs(diffDays)} 天
              </Tag>
            )}
          </span>
        );
      },
      sorter: (a, b) => new Date(a.predictedTime) - new Date(b.predictedTime),
    },
    {
      title: '可信度',
      dataIndex: 'confidence',
      key: 'confidence',
      width: 100,
      render: (confidence) => `${confidence}%`,
      sorter: (a, b) => a.confidence - b.confidence,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            onClick={() => handleSuggestionSelect(record)}
          >
            查看
          </Button>
          <Button
            size="small"
            danger
            onClick={() => {
              Modal.confirm({
                title: '确认处理',
                icon: <ExclamationCircleOutlined />,
                content: `您确定要标记"${record.deviceName}"的维护建议为已处理吗？`,
                onOk() {
                  message.success('已标记为处理完成');
                  // 实际项目中需要调用API更新状态
                  setSuggestions(prev => prev.filter(item => item.id !== record.id));
                },
                okText: '确认',
                cancelText: '取消',
              });
            }}
          >
            处理
          </Button>
        </Space>
      ),
    },
  ];

  // 历史记录表格列定义
  const historyColumns = [
    {
      title: '维护ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: '设备名称',
      dataIndex: 'deviceName',
      key: 'deviceName',
      width: 150,
    },
    {
      title: '维护类型',
      dataIndex: 'maintenanceType',
      key: 'maintenanceType',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        let color = '';
        let text = '';

        switch (status) {
          case 'completed':
            color = 'success';
            text = '已完成';
            break;
          case 'in_progress':
            color = 'processing';
            text = '进行中';
            break;
          case 'scheduled':
            color = 'warning';
            text = '已计划';
            break;
          default:
            color = 'default';
            text = '未知';
        }

        return <Badge status={color} text={text} />;
      },
      filters: [
        { text: '已完成', value: 'completed' },
        { text: '进行中', value: 'in_progress' },
        { text: '已计划', value: 'scheduled' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '维护时间',
      dataIndex: 'maintenanceTime',
      key: 'maintenanceTime',
      width: 150,
    },
    {
      title: '维护人员',
      dataIndex: 'operator',
      key: 'operator',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          onClick={() => {
            Modal.info({
              title: '维护详情',
              width: 600,
              content: (
                <div>
                  <Descriptions column={2} bordered size="small">
                    <Descriptions.Item label="维护ID">{record.id}</Descriptions.Item>
                    <Descriptions.Item label="设备名称">{record.deviceName}</Descriptions.Item>
                    <Descriptions.Item label="维护类型">{record.maintenanceType}</Descriptions.Item>
                    <Descriptions.Item label="状态">
                      <Badge
                        status={
                          record.status === 'completed' ? 'success' :
                            record.status === 'in_progress' ? 'processing' : 'warning'
                        }
                        text={
                          record.status === 'completed' ? '已完成' :
                            record.status === 'in_progress' ? '进行中' : '已计划'
                        }
                      />
                    </Descriptions.Item>
                    <Descriptions.Item label="维护时间">{record.maintenanceTime}</Descriptions.Item>
                    <Descriptions.Item label="维护人员">{record.operator}</Descriptions.Item>
                    <Descriptions.Item label="故障类型" span={2}>{record.faultType}</Descriptions.Item>
                    <Descriptions.Item label="维护内容" span={2}>{record.content}</Descriptions.Item>
                    <Descriptions.Item label="维护结果" span={2}>{record.result}</Descriptions.Item>
                  </Descriptions>
                </div>
              ),
              okText: '关闭',
            });
          }}
        >
          详情
        </Button>
      ),
    },
  ];

  // 渲染维护步骤
  const renderMaintenanceSteps = () => {
    if (!maintenanceDetail || !maintenanceDetail.steps) return null;

    return (
      <div style={{ marginTop: 16 }}>
        <Title level={4}>维护步骤</Title>
        <Steps
          direction="vertical"
          current={-1}
          items={maintenanceDetail.steps.map((step, index) => ({
            title: step.title,
            description: (
              <div>
                <Paragraph>{step.description}</Paragraph>
                {step.tools && (
                  <div>
                    <Text strong>所需工具：</Text>
                    {step.tools.map((tool, i) => (
                      <Tag key={i} style={{ margin: '0 4px 4px 0' }}>{tool}</Tag>
                    ))}
                  </div>
                )}
                {step.estimatedTime && (
                  <div style={{ marginTop: 8 }}>
                    <Text strong>预计时间：</Text>
                    <Text>{step.estimatedTime}</Text>
                  </div>
                )}
                {step.notes && (
                  <div style={{ marginTop: 8 }}>
                    <Text type="secondary">{step.notes}</Text>
                  </div>
                )}
              </div>
            )
          }))}
        />
      </div>
    );
  };

  // 渲染历史维护记录
  const renderMaintenanceHistory = () => {
    if (!maintenanceDetail || !maintenanceDetail.maintenanceHistory) return null;

    return (
      <div style={{ marginTop: 24 }}>
        <Title level={4}>历史维护记录</Title>
        <Timeline mode="horizontal" style={{ padding: '24px 0' }}>
          {maintenanceDetail.maintenanceHistory.map((record, index) => (
            <Timeline.Item
              key={index}
              color={
                record.status === 'completed' ? 'green' :
                  record.status === 'in_progress' ? 'blue' : 'orange'
              }
              label={
                <div style={{ marginTop: '8px', whiteSpace: 'nowrap' }}>
                  {record.date}
                </div>
              }
            >
              <Card size="small" style={{ width: '200px' }}>
                <Text strong style={{ display: 'block', marginBottom: '8px' }}>{record.type}</Text>
                <div style={{ fontSize: '12px' }}>
                  <div>操作人员: {record.operator}</div>
                  <div>内容: {record.content}</div>
                  {record.result && <div>结果: {record.result}</div>}
                </div>
              </Card>
            </Timeline.Item>
          ))}
        </Timeline>
      </div>
    );
  };

  // 渲染设备详情
  const renderDeviceInfo = () => {
    if (!maintenanceDetail || !maintenanceDetail.deviceInfo) return null;

    const { deviceInfo } = maintenanceDetail;

    return (
      <Card title="设备信息" bordered={false} style={{ marginBottom: 16 }}>
        <Descriptions column={2} bordered>
          <Descriptions.Item label="设备ID">{deviceInfo.id}</Descriptions.Item>
          <Descriptions.Item label="设备名称">{deviceInfo.name}</Descriptions.Item>
          <Descriptions.Item label="设备型号">{deviceInfo.model}</Descriptions.Item>
          <Descriptions.Item label="生产商">{deviceInfo.manufacturer}</Descriptions.Item>
          <Descriptions.Item label="安装日期">{deviceInfo.installDate}</Descriptions.Item>
          <Descriptions.Item label="运行时间">{deviceInfo.runningHours} 小时</Descriptions.Item>
          <Descriptions.Item label="当前状态">
            <Badge
              status={
                deviceInfo.status === 'normal' ? 'success' :
                  deviceInfo.status === 'warning' ? 'warning' : 'error'
              }
              text={
                deviceInfo.status === 'normal' ? '正常' :
                  deviceInfo.status === 'warning' ? '预警' : '故障'
              }
            />
          </Descriptions.Item>
          <Descriptions.Item label="当前温度">{deviceInfo.currentTemperature} °C</Descriptions.Item>
        </Descriptions>
      </Card>
    );
  };

  // 渲染维护建议详情
  const renderSuggestionDetail = () => {
    if (!maintenanceDetail) return <Spin tip="加载中..." />;

    return (
      <div style={{ height: '100%', overflow: 'auto' }}>
        <Card
          title={
            <Space>
              <ToolOutlined />
              <span>维护建议详情</span>
              <Tag
                color={
                  maintenanceDetail.priority === 'high' ? 'error' :
                    maintenanceDetail.priority === 'medium' ? 'warning' : 'success'
                }
              >
                {maintenanceDetail.priority === 'high' ? '高优先级' :
                  maintenanceDetail.priority === 'medium' ? '中优先级' : '低优先级'}
              </Tag>
            </Space>
          }
          extra={
            <Space>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => {
                  message.success('维护报告导出成功');
                }}
              >
                导出报告
              </Button>
              <Button
                type="primary"
                icon={<BellOutlined />}
                onClick={() => {
                  message.success('通知已发送');
                }}
              >
                发送通知
              </Button>
            </Space>
          }
          bordered={false}
          style={{ height: '100%' }}
        >
          {maintenanceDetail.urgentWarning && (
            <Alert
              message="紧急维护提示"
              description={maintenanceDetail.urgentWarning}
              type="error"
              showIcon
              icon={<WarningOutlined />}
              style={{ marginBottom: 16 }}
            />
          )}

          <Descriptions title="故障预测" bordered column={2}>
            <Descriptions.Item label="预测故障类型">{maintenanceDetail.faultType}</Descriptions.Item>
            <Descriptions.Item label="预测故障时间">{maintenanceDetail.predictedTime}</Descriptions.Item>
            <Descriptions.Item label="可信度">{maintenanceDetail.confidence}%</Descriptions.Item>
            <Descriptions.Item label="预计维护时间">{maintenanceDetail.estimatedMaintenanceTime}</Descriptions.Item>
            <Descriptions.Item label="预计成本">{maintenanceDetail.estimatedCost}</Descriptions.Item>
            <Descriptions.Item label="推荐操作人员">{maintenanceDetail.recommendedOperator}</Descriptions.Item>
            <Descriptions.Item label="建议措施" span={2}>{maintenanceDetail.suggestion}</Descriptions.Item>
            <Descriptions.Item label="潜在风险" span={2}>{maintenanceDetail.potentialRisks}</Descriptions.Item>
          </Descriptions>

          {renderDeviceInfo()}

          <Collapse defaultActiveKey={['1']} style={{ marginBottom: 16 }}>
            <Panel header="故障预测依据" key="1">
              <Paragraph>
                <ul>
                  {maintenanceDetail.predictionBasis && maintenanceDetail.predictionBasis.map((basis, index) => (
                    <li key={index}>{basis}</li>
                  ))}
                </ul>
              </Paragraph>
              {maintenanceDetail.similarCases && (
                <div style={{ marginTop: 16 }}>
                  <Text strong>类似故障案例：</Text>
                  <ul>
                    {maintenanceDetail.similarCases.map((caseItem, index) => (
                      <li key={index}>
                        <Text>{caseItem.description}</Text>
                        {caseItem.solution && (
                          <div style={{ marginTop: 4, marginLeft: 24 }}>
                            <Text type="secondary">解决方案: {caseItem.solution}</Text>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Panel>
          </Collapse>

          {renderMaintenanceSteps()}

          <Divider />

          {renderMaintenanceHistory()}
        </Card>
      </div>
    );
  };

  return (
    <div style={{ padding: 16 }}>
      <Spin spinning={loading && !suggestions.length}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Tabs defaultActiveKey="suggestions">
              <TabPane
                tab={
                  <span>
                    <ToolOutlined />
                    维护建议
                  </span>
                }
                key="suggestions"
              >
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                      <Title level={3}>维护建议</Title>
                      <Space>
                        <Select
                          placeholder="按优先级筛选"
                          style={{ width: 150 }}
                          allowClear
                          onChange={setFilterPriority}
                        >
                          <Option value="high">高优先级</Option>
                          <Option value="medium">中优先级</Option>
                          <Option value="low">低优先级</Option>
                        </Select>
                        <Button icon={<FilterOutlined />}>筛选</Button>
                        <Input.Search
                          placeholder="搜索设备"
                          style={{ width: 200 }}
                          onSearch={value => console.log('搜索:', value)}
                        />
                      </Space>
                    </div>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Card title="维护建议列表" bordered={false}>
                      <Table
                        columns={suggestionColumns}
                        dataSource={suggestions}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 'max-content', y: 'calc(70vh - 260px)' }}
                        size="small"
                        rowClassName={(record) => record.id === selectedSuggestion?.id ? 'ant-table-row-selected' : ''}
                        onRow={(record) => ({
                          onClick: () => handleSuggestionSelect(record),
                        })}
                      />
                    </Card>
                  </Col>
                </Row>

                {/* 维护建议详情弹窗 */}
                <Modal
                  title="维护建议详情"
                  open={isDetailModalVisible}
                  onCancel={handleModalClose}
                  width="70vw"
                  style={{ top: 20 }}
                  bodyStyle={{ height: '80vh', overflow: 'auto' }}
                  footer={[
                    <Button key="close" onClick={handleModalClose}>
                      关闭
                    </Button>,
                    <Button 
                      key="export" 
                      icon={<FilePdfOutlined />}
                      onClick={() => {
                        message.success('维护报告导出成功');
                      }}
                    >
                      导出报告
                    </Button>,
                    <Button
                      key="notify"
                      type="primary"
                      icon={<BellOutlined />}
                      onClick={() => {
                        message.success('通知已发送');
                        handleModalClose();
                      }}
                    >
                      发送通知
                    </Button>
                  ]}
                >
                  {renderSuggestionDetail()}
                </Modal>
              </TabPane>

              <TabPane
                tab={
                  <span>
                    <ClockCircleOutlined />
                    历史记录
                  </span>
                }
                key="history"
              >
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                      <Title level={3}>维护历史</Title>
                      <Space>
                        <Button icon={<DownloadOutlined />}>导出报告</Button>
                      </Space>
                    </div>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Card bordered={false}>
                      <Table
                        columns={historyColumns}
                        dataSource={maintenanceHistory}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 'max-content' }}
                      />
                    </Card>
                  </Col>
                </Row>
              </TabPane>
            </Tabs>
          </Col>
        </Row>
      </Spin>
    </div>
  );
};

export default MaintenanceSuggestions;