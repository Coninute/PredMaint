import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import './App.css';

// 导入页面组件
import Dashboard from './pages/Dashboard';
import DeviceMonitoring from './pages/DeviceMonitoring';
import HistoricalData from './pages/HistoricalData';
import MaintenanceSuggestions from './pages/MaintenanceSuggestions';
import Settings from './pages/Settings';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login';

function App() {
  // 简单的登录状态判断（可用localStorage等方式增强）
  const isLoggedIn = true; // 这里可根据实际登录状态调整

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#0A1F3C',
          colorError: '#FF4D4F',
          colorSuccess: '#52C41A',
          colorWarning: '#FAAD14',
        },
      }}
    >
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={isLoggedIn ? <MainLayout /> : <Login />}>
            <Route index element={<Dashboard />} />
            <Route path="device-monitoring" element={<DeviceMonitoring />} />
            <Route path="historical-data" element={<HistoricalData />} />
            <Route path="maintenance-suggestions" element={<MaintenanceSuggestions />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;
