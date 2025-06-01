import { useState, useEffect, useRef } from 'react';
import {
  Row,
  Col,
  Card,
  DatePicker,
  Select,
  Button,
  Space,
  Table,
  Typography,
  Spin,
  Tooltip,
  Checkbox,
  Modal,
  Form,
  Input,
  Radio,
  message
} from 'antd';
import {
  DownloadOutlined,
  SearchOutlined,
  LineChartOutlined,
  BarChartOutlined,
  PieChartOutlined,
  FileExcelOutlined,
  FilePdfOutlined
} from '@ant-design/icons';
import * as echarts from 'echarts';
import { mockDeviceList, mockHistoricalData } from './data.js';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const HistoricalData = () => {
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState([]);
  const [timeGranularity, setTimeGranularity] = useState('hour');
  const [deviceList, setDeviceList] = useState(mockDeviceList);
  const [selectedDevices, setSelectedDevices] = useState(mockDeviceList.slice(0, 5).map(d => d.id));
  const [dataType, setDataType] = useState('temperature');
  const [historicalData, setHistoricalData] = useState(mockHistoricalData);
  const [chartType, setChartType] = useState('line');
  const [exportVisible, setExportVisible] = useState(false);

  const chartRef = useRef(null);
  const scatterChartRef = useRef(null);

  // 修改设备选择处理函数
  const handleDeviceChange = (deviceId) => {
    const device = deviceList.find(d => d.id === deviceId);
    setSelectedDevices([device.id]);
    setHistoricalData(mockHistoricalData); // 使用静态数据
  };

  // 渲染图表
  useEffect(() => {
    if (!loading && historicalData && chartRef.current) {
      const chart = echarts.init(chartRef.current);

      // 折线图或柱状图配置
      if (chartType === 'line' || chartType === 'bar') {
        const series = selectedDevices.map((deviceId, index) => {
          const deviceName = deviceList.find(d => d.id === deviceId)?.name || deviceId;
          return {
            name: deviceName,
            type: chartType,
            data: historicalData.metrics[dataType].map(metric => metric.value),
            ...(chartType === 'line' ? {
              smooth: true,
              symbol: 'circle',
              symbolSize: 5,
              sampling: 'average',
              lineStyle: {
                width: 2
              }
            } : {})
          };
        });

        chart.setOption({
          title: {
            text: `设备${dataType === 'temperature' ? '温度' : dataType === 'vibration' ? '振动' : '电流'}历史数据对比`,
            left: 'center'
          },
          tooltip: {
            trigger: 'axis',
            formatter: function (params) {
              let result = params[0].axisValueLabel + '<br/>';
              params.forEach(param => {
                const color = param.color;
                const seriesName = param.seriesName;
                const value = param.value;
                const unit = dataType === 'temperature' ? '°C' :
                  dataType === 'vibration' ? 'm/s²' : 'A';
                result += `<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${color};"></span> ${seriesName}: ${value} ${unit}<br/>`;
              });
              return result;
            }
          },
          legend: {
            data: selectedDevices.map(deviceId => {
              const device = deviceList.find(d => d.id === deviceId);
              return device ? device.name : deviceId;
            }),
            bottom: 0
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '15%',
            containLabel: true
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            }
          },
          xAxis: {
            type: 'category',
            boundaryGap: chartType === 'bar',
            data: historicalData.timestamps,
            axisLabel: {
              formatter: function (value) {
                if (timeGranularity === 'hour') {
                  return value.substring(11, 16); // 只显示时:分
                } else if (timeGranularity === 'day') {
                  return value.substring(5, 10); // 只显示月-日
                } else {
                  return value.substring(0, 10); // 只显示年-月-日
                }
              }
            }
          },
          yAxis: {
            type: 'value',
            name: dataType === 'temperature' ? '温度 (°C)' :
              dataType === 'vibration' ? '振动 (m/s²)' : '电流 (A)',
            axisLabel: {
              formatter: function (value) {
                return value + (dataType === 'temperature' ? ' °C' :
                  dataType === 'vibration' ? ' m/s²' : ' A');
              }
            }
          },
          series: series
        });
      } else if (chartType === 'scatter') {
        // 渲染温度与振动关系散点图
        const scatterData = historicalData.metrics.temperature.map((item, idx) => [item.value, historicalData.metrics.vibration[idx]?.value]);
        chart.setOption({
          title: {
            text: '温度与振动关系散点图',
            left: 'center'
          },
          tooltip: {
            trigger: 'item',
            formatter: function (param) {
              return `温度: ${param.value[0]} °C<br/>振动: ${param.value[1]} m/s²`;
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '15%',
            containLabel: true
          },
          xAxis: {
            type: 'value',
            name: '温度 (°C)',
            axisLabel: {
              formatter: '{value} °C'
            }
          },
          yAxis: {
            type: 'value',
            name: '振动 (m/s²)',
            axisLabel: {
              formatter: '{value} m/s²'
            }
          },
          series: [{
            name: '温度-振动',
            type: 'scatter',
            data: scatterData,
            symbolSize: 10
          }]
        });
      }

      // 窗口大小调整时重绘图表
      const handleResize = () => {
        chart.resize();
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        chart.dispose();
      };
    }
  }, [loading, historicalData, chartType, selectedDevices, deviceList, dataType, timeGranularity]);

  // 渲染故障率与运行参数关系的散点图
  useEffect(() => {
    if (!loading && historicalData && scatterChartRef.current) {
      const scatterChart = echarts.init(scatterChartRef.current);

      // 组装散点数据：每个设备一组，x为温度/振动，y为故障率
      const scatterSeries = selectedDevices.map(deviceId => {
        const deviceName = deviceList.find(d => d.id === deviceId)?.name || deviceId;
        // 取温度和故障率一一对应
        const xArr = historicalData.metrics[dataType];
        const yArr = historicalData.metrics.faultRate;
        const scatterData = xArr.map((item, idx) => [item.value, yArr[idx]?.value]);
        return {
          name: deviceName,
          type: 'scatter',
          data: scatterData,
          symbolSize: function (data) {
            return Math.sqrt(data[1]) + 5;
          }
        };
      });

      scatterChart.setOption({
        title: {
          text: '故障率与运行参数关系',
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: function (param) {
            const deviceName = param.seriesName;
            return `${deviceName}<br/>${dataType === 'temperature' ? '温度' : '振动'}: ${param.value[0]}${dataType === 'temperature' ? ' °C' : ' m/s²'}<br/>故障率: ${param.value[1]}%`;
          }
        },
        legend: {
          data: selectedDevices.map(deviceId => {
            const device = deviceList.find(d => d.id === deviceId);
            return device ? device.name : deviceId;
          }),
          bottom: 0
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'value',
          name: dataType === 'temperature' ? '温度 (°C)' : '振动 (m/s²)',
          axisLabel: {
            formatter: function (value) {
              return value + (dataType === 'temperature' ? ' °C' : ' m/s²');
            }
          }
        },
        yAxis: {
          type: 'value',
          name: '故障率 (%)',
          axisLabel: {
            formatter: '{value} %'
          },
          max: 100
        },
        series: scatterSeries,
        visualMap: {
          min: 0,
          max: 100,
          dimension: 1, // 基于故障率（Y轴值）
          orient: 'vertical',
          right: 10,
          top: 'center',
          text: ['高', '低'],
          calculable: true,
          inRange: {
            color: ['#52C41A', '#FAAD14', '#FF4D4F']
          }
        }
      });

      // 窗口大小调整时重绘图表
      const handleResize = () => {
        scatterChart.resize();
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        scatterChart.dispose();
      };
    }
  }, [loading, historicalData, selectedDevices, deviceList, dataType]);

  // 渲染历史数据表格
  const renderDataTable = () => {
    if (!historicalData) return null;

    const columns = [
      {
        title: '时间',
        dataIndex: 'timestamp',
        key: 'timestamp',
        fixed: 'left',
        width: 180
      }
    ];

    // 为每个选中的设备添加列
    selectedDevices.forEach(deviceId => {
      const deviceName = deviceList.find(d => d.id === deviceId)?.name || deviceId;
      columns.push({
        title: deviceName,
        dataIndex: deviceId,
        key: deviceId,
        render: (value) => value !== undefined ? `${value} ${dataType === 'temperature' ? '°C' : dataType === 'vibration' ? 'm/s²' : 'A'}` : '--'
      });
    });

    // 构建表格数据
    const dataSource = historicalData.timestamps.map((timestamp, index) => {
      const row = {
        key: index,
        timestamp: timestamp
      };
      selectedDevices.forEach(deviceId => {
        // 这里假设所有设备用同一组 mock 数据
        row[deviceId] = historicalData.metrics[dataType][index]?.value;
      });
      return row;
    });

    return (
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 'max-content' }}
        size="small"
      />
    );
  };

  // 处理导出数据
  const handleExportData = () => {
    setExportVisible(true);
  };

  // 完成导出
  const handleExportSubmit = (values) => {
    console.log('导出配置:', values);
    setExportVisible(false);
    message.success('数据导出成功');
  };

  // 处理搜索
  const handleSearch = () => {
    if (selectedDevices.length === 0) {
      message.warning('请至少选择一个设备');
      return;
    }

    if (dateRange.length !== 2) {
      message.warning('请选择日期范围');
      return;
    }

    // 触发历史数据加载
    setHistoricalData(mockHistoricalData); // 使用静态数据
  };

  useEffect(() => {
    setLoading(false);
    setSelectedDevices(mockDeviceList.slice(0, 5).map(d => d.id));
    setHistoricalData(mockHistoricalData);
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <Spin spinning={loading && !historicalData}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Card bordered={false}>
              <Title level={3}>历史数据分析</Title>

              <Form layout="horizontal">
                <Row gutter={16}>
                  <Col span={8}>
                    <Form.Item label="设备选择" required>
                      <Select
                        mode="multiple"
                        style={{ width: '100%' }}
                        placeholder="请选择设备"
                        value={selectedDevices}
                        onChange={setSelectedDevices}
                        maxTagCount={2}
                      >
                        {deviceList.map(device => (
                          <Option key={device.id} value={device.id}>
                            {device.name}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={7}>
                    <Form.Item label="日期范围" required>
                      <RangePicker
                        showTime
                        style={{ width: '100%' }}
                        onChange={setDateRange}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={3}>
                    <Form.Item label="时间粒度">
                      <Select
                        value={timeGranularity}
                        onChange={setTimeGranularity}
                        style={{ width: '100%' }}
                      >
                        <Option value="hour">小时</Option>
                        <Option value="day">天</Option>
                        <Option value="month">月</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={3}>
                    <Form.Item label="数据类型">
                      <Select
                        value={dataType}
                        onChange={setDataType}
                        style={{ width: '100%' }}
                      >
                        <Option value="temperature">温度</Option>
                        <Option value="vibration">振动</Option>
                        <Option value="current">电流</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={3} style={{ textAlign: 'right' }}>
                    <Button
                      type="primary"
                      icon={<SearchOutlined />}
                      onClick={handleSearch}
                      style={{ width: 100, marginTop: 0 }}
                    >
                      查询
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card>
          </Col>
        </Row>

        {historicalData && (
          <>
            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
              <Col span={24}>
                <Card
                  title="数据可视化"
                  bordered={false}
                  extra={
                    <Space>
                      <Tooltip title="折线图">
                        <Button
                          type={chartType === 'line' ? 'primary' : 'default'}
                          icon={<LineChartOutlined />}
                          onClick={() => setChartType('line')}
                        />
                      </Tooltip>
                      <Tooltip title="柱状图">
                        <Button
                          type={chartType === 'bar' ? 'primary' : 'default'}
                          icon={<BarChartOutlined />}
                          onClick={() => setChartType('bar')}
                        />
                      </Tooltip>
                      <Tooltip title="散点图">
                        <Button
                          type={chartType === 'scatter' ? 'primary' : 'default'}
                          icon={<PieChartOutlined />}
                          onClick={() => setChartType('scatter')}
                        />
                      </Tooltip>
                      <Button
                        icon={<DownloadOutlined />}
                        onClick={handleExportData}
                      >
                        导出数据
                      </Button>
                    </Space>
                  }
                >
                  <div ref={chartRef} style={{ height: 400, width: '100%' }} />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
              <Col span={24}>
                <Card title="故障率分析" bordered={false}>
                  <div ref={scatterChartRef} style={{ height: 400, width: '100%' }} />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
              <Col span={24}>
                <Card title="历史数据表格" bordered={false}>
                  {renderDataTable()}
                </Card>
              </Col>
            </Row>
          </>
        )}

        <Modal
          title="导出数据"
          open={exportVisible}
          onCancel={() => setExportVisible(false)}
          footer={null}
        >
          <Form onFinish={handleExportSubmit} layout="vertical">
            <Form.Item name="exportType" label="导出格式" initialValue="excel">
              <Radio.Group>
                <Radio value="excel">
                  <Space>
                    <FileExcelOutlined />
                    Excel
                  </Space>
                </Radio>
                <Radio value="pdf">
                  <Space>
                    <FilePdfOutlined />
                    PDF
                  </Space>
                </Radio>
              </Radio.Group>
            </Form.Item>

            <Form.Item name="fileName" label="文件名称" initialValue="历史数据">
              <Input placeholder="请输入文件名称" />
            </Form.Item>

            <Form.Item name="exportContent" label="导出内容">
              <Checkbox.Group>
                <Row>
                  <Col span={8}>
                    <Checkbox value="timestamps" defaultChecked>时间戳</Checkbox>
                  </Col>
                  <Col span={8}>
                    <Checkbox value="temperature" defaultChecked>温度数据</Checkbox>
                  </Col>
                  <Col span={8}>
                    <Checkbox value="vibration" defaultChecked>振动数据</Checkbox>
                  </Col>
                  <Col span={8}>
                    <Checkbox value="current">电流数据</Checkbox>
                  </Col>
                  <Col span={8}>
                    <Checkbox value="faultRate">故障率</Checkbox>
                  </Col>
                </Row>
              </Checkbox.Group>
            </Form.Item>

            <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
              <Button style={{ marginRight: 8 }} onClick={() => setExportVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                导出
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </Spin>
    </div>
  );
};

export default HistoricalData; 