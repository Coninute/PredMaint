import React from 'react';
import { Button, Table, Space } from 'antd';
import { ToolOutlined, DownloadOutlined } from '@ant-design/icons';

const OperationPanel = ({ maintenanceRecords, onMaintenance, onExportData, selectedDevice }) => {
  // 表格列定义
  const columns = [
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
      render: (text) => <span>{text.split(' ')[0]}</span>,
    },
    {
      title: '设备',
      dataIndex: 'deviceId',
      key: 'deviceId',
      render: (text) => <span>{text}</span>,
    },
    {
      title: '操作人',
      dataIndex: 'operator',
      key: 'operator',
      render: (text) => <span>{text}</span>,
    },
  ];

  return (
    <div className="operation-panel-container">
      <div className="panel-title">
        <ToolOutlined style={{ marginRight: '8px', fontSize: '18px', color: '#4fc3f7' }} />
        <span>操作面板</span>
      </div>

      <div className="operation-buttons" style={{ marginBottom: '15px', display: 'flex' }}>
        <Button
          type="primary"
          icon={<ToolOutlined />}
          className="operation-button"
          onClick={onMaintenance}
          disabled={!selectedDevice}
          style={{ background: '#1890ff', border: 'none' }}
        >
          立即维护
        </Button>
        <Button
          icon={<DownloadOutlined />}
          className="operation-button"
          onClick={onExportData}
          style={{ color: '#1890ff', background: 'transparent', border: '1px solid #1890ff' }}
        >
          导出数据
        </Button>
      </div>

      <div className="maintenance-records">
        <Table
          columns={columns}
          dataSource={maintenanceRecords}
          rowKey="id"
          size="small"
          pagination={false}
          sticky
          scroll={{ y: true }}
          style={{
            background: 'transparent',
            color: 'white',
            width: '100%'
          }}
        />
      </div>
    </div>
  );
};

export default OperationPanel;
