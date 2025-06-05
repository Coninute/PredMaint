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
import MaintenanceScheduleModal from './components/MaintenanceScheduleModal'; // 引入排班弹窗组件

const { Title } = Typography;

const MaintenanceSuggestions = () => {
  const [suggestions, setSuggestions] = useState(mockMaintenanceSuggestions);
  const [maintenanceHistory, setMaintenanceHistory] = useState(mockMaintenanceHistory);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [maintenanceDetail, setMaintenanceDetail] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);

  // 新增 State 用于维护安排
  const [isScheduleModalVisible, setIsScheduleModalVisible] = useState(false);
  const [scheduledTasks, setScheduledTasks] = useState([]); // 用于存储安排后的任务
  const [currentSuggestionForSchedule, setCurrentSuggestionForSchedule] = useState(null);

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

  // 处理安排维护弹窗
  const handleOpenScheduleModal = (suggestion) => {
    setCurrentSuggestionForSchedule(suggestion);
    setIsScheduleModalVisible(true);
  };

  const handleCloseScheduleModal = () => {
    setIsScheduleModalVisible(false);
    setCurrentSuggestionForSchedule(null);
  };

  const handleConfirmSchedule = (scheduleDetails) => {
    if (!currentSuggestionForSchedule) return;

    const newScheduledTask = {
      ...currentSuggestionForSchedule,
      ...scheduleDetails, // 包含 assignedPersonnel, scheduledDate, remarks
      scheduleId: `task-${Date.now()}`,
      status: '已安排', // 新增状态
    };

    setScheduledTasks(prevTasks => [newScheduledTask, ...prevTasks]);
    setSuggestions(prevSuggestions => 
      prevSuggestions.filter(suggestion => suggestion.id !== currentSuggestionForSchedule.id)
    );

    message.success(`设备 "${currentSuggestionForSchedule.deviceName}" 的维护任务已安排!`);
    handleCloseScheduleModal();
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
      title: '影响等级',
      dataIndex: 'impactLevel',
      key: 'impactLevel',
      width: 100,
      render: (impact) => {
        let color = '';
        let text = '';
        switch (impact) {
          case 'high': color = 'volcano'; text = '高'; break;
          case 'medium': color = 'orange'; text = '中'; break;
          case 'low': color = 'green'; text = '低'; break;
          default: color = 'default'; text = '未知';
        }
        return <Tag color={color}>{text}</Tag>;
      },
      filters: [
        { text: '高', value: 'high' },
        { text: '中', value: 'medium' },
        { text: '低', value: 'low' },
      ],
      onFilter: (value, record) => record.impactLevel === value,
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
            type="primary"
            size="small"
            ghost
            onClick={() => handleOpenScheduleModal(record)}
            style={{ marginLeft: 8 }}
          >
            安排维护
          </Button>
          <Button
            size="small"
            danger
            onClick={() => {
              Modal.confirm({
                title: '确认快速处理',
                icon: <ExclamationCircleOutlined />,
                content: `您确定要标记"${record.deviceName}"的维护建议为已处理吗？此操作将直接完成任务，不会进入排班。`,
                onOk() {
                  message.success('已标记为处理完成');
                  // 实际场景中可能需要调用API更新后端数据
                  setSuggestions(prev => prev.filter(item => item.id !== record.id));
                },
                okText: '确认',
                cancelText: '取消',
              });
            }}
            style={{ marginLeft: 8 }}
          >
            快速处理
          </Button>
        </Space>
      ),
    },
  ];

  // 历史维护记录表格列定义
  // 维护安排表列定义
  const scheduleTableColumns = [
    { title: '设备ID', dataIndex: 'deviceId', key: 'deviceId', width: 100 },
    { title: '设备名称', dataIndex: 'deviceName', key: 'deviceName', width: 150 },
    { title: '预测故障类型', dataIndex: 'faultType', key: 'faultType', width: 150 },
    {
      title: '指派人员',
      dataIndex: 'assignedPersonnel',
      key: 'assignedPersonnel',
      width: 120,
      render: (personnel) => Array.isArray(personnel) ? personnel.join(', ') : personnel,
    },
    { title: '计划维护日期', dataIndex: 'scheduledDate', key: 'scheduledDate', width: 180 },
    { title: '备注', dataIndex: 'remarks', key: 'remarks', width: 200 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => <Tag color="processing">{status}</Tag>,
    },
    // TODO: 可以添加操作，例如编辑或取消安排
  ];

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
                </span>
              ),
              children: (
                <Table
                  columns={historyColumns}
                  dataSource={maintenanceHistory} // 修正 dataSource
                  rowKey="id"
                  pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: true,
                  }}
                />
              ),
            },
            {
              key: 'schedule',
              label: (
                <span>
                  <ToolOutlined />
                  维护安排表
                </span>
              ),
              children: (
                <div>
                  <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title level={5} style={{ margin: 0 }}>已安排维护任务</Title>
                    <Button onClick={() => alert('导出功能待实现')}>导出安排表</Button>
                  </div>
                  <Table
                    columns={scheduleTableColumns} // 使用定义的列
                    dataSource={scheduledTasks}    // 使用新的 state
                    rowKey="scheduleId"
                    pagination={{ pageSize: 10 }}
                    scroll={{ y: 400 }}
                  />
                </div>
              ),
            },
          ]}
        />
      </Card>

      {selectedSuggestion && (
        <MaintenanceDetailModal
          visible={isDetailModalVisible}
          onClose={handleModalClose}
          suggestion={selectedSuggestion}
          detail={maintenanceDetail}
        />
      )}

      {/* 启用并传递 props 给 MaintenanceScheduleModal */}
      {isScheduleModalVisible && currentSuggestionForSchedule && (
        <MaintenanceScheduleModal 
          visible={isScheduleModalVisible}
          onCancel={handleCloseScheduleModal}
          onConfirm={handleConfirmSchedule}
          suggestion={currentSuggestionForSchedule}
        />
      )}
    </div>
  );
};

export default MaintenanceSuggestions;
