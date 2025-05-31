import { useState } from 'react';
import { Layout, Menu, theme, Avatar, Dropdown, Space, Button } from 'antd';
import {
  DashboardOutlined,
  DesktopOutlined,
  HistoryOutlined,
  ToolOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  FullscreenOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import BigScreen from '../../pages/BigScreen';

const { Header, Sider, Content } = Layout;

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [bigScreenVisible, setBigScreenVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 菜单项配置
  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: '系统概览',
    },
    {
      key: '/device-monitoring',
      icon: <DesktopOutlined />,
      label: '设备监控',
    },
    {
      key: '/historical-data',
      icon: <HistoryOutlined />,
      label: '历史数据',
    },
    {
      key: '/maintenance-suggestions',
      icon: <ToolOutlined />,
      label: '维护建议',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
  ];

  // 用户信息下拉菜单
  const userMenu = (
    <Menu>
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={() => {
        // 退出登录逻辑
        window.location.href = '/login';
      }}>
        退出登录
      </Menu.Item>
    </Menu>
  );

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        style={{
          boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
          zIndex: 10,
          height: '100vh',
          overflow: 'hidden',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0
        }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <h1 style={{
            margin: 0,
            fontSize: collapsed ? '16px' : '20px',
            color: '#1890ff',
            whiteSpace: 'nowrap',
            overflow: 'hidden'
          }}>
            {collapsed ? 'PDM' : '设备预测性维护系统'}
          </h1>
        </div>
        <div style={{ height: 'calc(100vh - 64px)', overflow: 'auto' }}>
          <Menu
            theme="light"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
          />
        </div>
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        <Header
          style={{
            background: colorBgContainer,
            padding: 0,
            boxShadow: '0 2px 8px #f0f1f2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 56,
            position: 'sticky',
            top: 0,
            zIndex: 1,
            width: '100%'
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '20px', width: 56, height: 56 }}
          />
          {/* 大屏模式按钮 */}
          <Button
            type="primary"
            icon={<FullscreenOutlined />}
            onClick={() => setBigScreenVisible(true)}
            style={{ marginRight: 16 }}
          >
            可视化大屏
          </Button>
          {/* 用户信息展示模块 */}
          <div style={{ marginRight: 32 }}>
            <Dropdown overlay={userMenu} placement="bottomRight">
              <Space>
                <Avatar size={32} icon={<UserOutlined />} />
                <span style={{ fontWeight: 500, color: '#0A1F3C' }}>admin</span>
              </Space>
            </Dropdown>
          </div>
        </Header>
        <Content style={{
          margin: '24px 16px',
          padding: 24,
          background: colorBgContainer,
          borderRadius: borderRadiusLG,
          minHeight: 'calc(100vh - 104px)', /* 100vh - header height - margins */
          height: 'calc(100vh - 104px)',
          overflow: 'auto'
        }}>
          <Outlet />
        </Content>
      </Layout>
      {/* 大屏模式组件 */}
      <BigScreen
        visible={bigScreenVisible}
        onClose={() => setBigScreenVisible(false)}
      />

      {/* 全局样式 */}
      <style jsx="true">{`
        body {
          overflow: hidden;
          margin: 0;
          padding: 0;
        }
        /* 自定义滚动条样式 */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </Layout>
  );
};

export default MainLayout;