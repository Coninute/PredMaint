import { useState } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Typography,
  Modal,
  message,
  Badge,
  Tabs
} from 'antd';
import { ExclamationCircleOutlined, ToolOutlined, HistoryOutlined } from '@ant-design/icons';
import { mockMaintenanceSuggestions, mockMaintenanceDetail, mockMaintenanceHistory } from './mockData';
import MaintenanceDetailModal from './components/MaintenanceDetailModal';

const { Title } = Typography;

const MaintenanceSuggestions = () => {
  const [suggestions, setSuggestions] = useState(mockMaintenanceSuggestions);
  const [maintenanceHistory, setMaintenanceHistory] = useState(mockMaintenanceHistory);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [maintenanceDetail, setMaintenanceDetail] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);

  const handleSuggestionSelect = (suggestion) => {
    setSelectedSuggestion(suggestion);
    setMaintenanceDetail(mockMaintenanceDetail);
    setIsDetailModalVisible(true);
  };

  const handleModalClose = () => {
    setIsDetailModalVisible(false);
    setSelectedSuggestion(null);
    setMaintenanceDetail(null);
  };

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

  // 历史维护记录表格列定义
  const historyColumns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      sorter: (a, b) => new Date(b.date) - new Date(a.date),
    },
    {
      title: '维护类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      filters: [
        { text: '定期维护', value: '定期维护' },
        { text: '故障维修', value: '故障维修' },
      ],
      onFilter: (value, record) => record.type.indexOf(value) === 0,
    },
    {
      title: '操作人员',
      dataIndex: 'operator',
      key: 'operator',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        let color = 'success';
        return <Badge status={color} text={status} />;
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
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
                  <p><strong>日期：</strong> {record.date}</p>
                  <p><strong>类型：</strong> {record.type}</p>
                  <p><strong>操作人员：</strong> {record.operator}</p>
                  <p><strong>状态：</strong> {record.status}</p>
                  <p><strong>描述：</strong> {record.description}</p>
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

  return (
    <div className="maintenance-suggestions">
      <Card>
        <Tabs
          defaultActiveKey="suggestions"
          tabPosition="top"
          items={[
            {
              key: 'suggestions',
              label: (
                <span>
                  <ToolOutlined />
                  维护建议
                  <Tag color="blue" style={{ marginLeft: 8 }}>
                    {suggestions.length}
                  </Tag>
                </span>
              ),
              children: (
                <Table
                  columns={suggestionColumns}
                  dataSource={suggestions}
                  rowKey="id"
                  pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                  }}
                />
              ),
            },
            {
              key: 'history',
              label: (
                <span>
                  <HistoryOutlined />
                  历史维护记录
                  <Tag color="green" style={{ marginLeft: 8 }}>
                    {maintenanceHistory.length}
                  </Tag>
                </span>
              ),
              children: (
                <Table
                  columns={historyColumns}
                  dataSource={maintenanceHistory}
                  rowKey="id"
                  pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: true,
                  }}
                />
              ),
            },
          ]}
        />
      </Card>

      <MaintenanceDetailModal
        visible={isDetailModalVisible}
        onClose={handleModalClose}
        suggestionData={selectedSuggestion}
        maintenanceDetail={maintenanceDetail}
      />
    </div>
  );
};

export default MaintenanceSuggestions;
