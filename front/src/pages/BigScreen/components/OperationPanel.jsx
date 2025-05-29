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
      <div className="chart-header">
        <div className="chart-title">操作面板</div>
      </div>
      
      <div className="operation-buttons">
        <Button
          type="primary"
          icon={<ToolOutlined />}
          className="operation-button"
          onClick={onMaintenance}
          disabled={!selectedDevice}
        >
          立即维护
        </Button>
        <Button
          type="default"
          icon={<DownloadOutlined />}
          className="operation-button"
          onClick={onExportData}
          ghost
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
          scroll={{ y: 135 }}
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
