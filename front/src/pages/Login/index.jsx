import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import './login.css';

const { Title, Text } = Typography;

// 设置token过期时间（毫秒）
const TOKEN_EXPIRATION_TIME = 24 * 60 * 60 * 1000; // 24小时

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // 获取用户之前尝试访问的页面路径
  const from = location.state?.from || '/';

  // 检查是否已登录，如果已登录则直接跳转到首页
  useEffect(() => {
    const token = localStorage.getItem('token');
    const expirationTime = localStorage.getItem('tokenExpiration');
    const currentTime = new Date().getTime();

    // 检查token是否存在且未过期
    if (token && expirationTime && currentTime < parseInt(expirationTime)) {
      navigate('/');
    } else if (token) {
      // token已过期，清除
      localStorage.removeItem('token');
      localStorage.removeItem('tokenExpiration');
      message.warning('登录已过期，请重新登录');
    }
  }, [navigate]);

  const onFinish = (values) => {
    setLoading(true);
    // 模拟登录校验
    setTimeout(() => {
      setLoading(false);
      if (values.username === 'admin' && values.password === '123456') {
        // 设置token
        localStorage.setItem('token', '123456');

        // 设置过期时间
        const expirationTime = new Date().getTime() + TOKEN_EXPIRATION_TIME;
        localStorage.setItem('tokenExpiration', expirationTime.toString());

        message.success('登录成功');
        // 登录成功后跳转回用户之前尝试访问的页面
        navigate(from, { replace: true });
      } else {
        message.error('用户名或密码错误');
      }
    }, 1000);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 60% 40%, #e0e7ff 60%, #0A1F3C 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 背景装饰 */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}>
        <svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx="80%" cy="20%" r="120" fill="#0A1F3C22" />
          <rect x="-60" y="70%" width="300" height="300" rx="80" fill="#0A1F3C11" />
          <circle cx="10%" cy="90%" r="80" fill="#0A1F3C18" />
        </svg>
      </div>
      <Card
        style={{
          width: 440,
          height: 420,
          boxShadow: '0 8px 32px rgba(10,31,60,0.18)',
          borderRadius: 16,
          zIndex: 1,
          background: 'rgba(255,255,255,0.98)',
          border: '1px solid #e0e7ff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <SafetyCertificateOutlined style={{ fontSize: 48, color: '#0A1F3C', marginBottom: 8 }} />
          <Title level={3} style={{ marginBottom: 0, color: '#0A1F3C', letterSpacing: 2 }}>设备预测性维护系统</Title>
          <Text type="secondary" style={{ fontSize: 16 }}>Industrial Predictive Maintenance</Text>
        </div>
        <Form
          name="login"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          autoComplete="off"
          style={{ marginTop: 16 }}
          className="login-form"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#0A1F3C' }} />}
              placeholder="用户名"
              size="large"
              autoFocus
              className="no-focus-effect"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#0A1F3C' }} />}
              placeholder="密码"
              size="large"
              className="no-focus-effect"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 8 }}>
            <Button
              type="primary"
              htmlType="submit"
              icon={<LoginOutlined />}
              size="large"
              block
              loading={loading}
              style={{ borderRadius: 8, background: '#0A1F3C', border: 'none' }}
            >
              登录
            </Button>
          </Form.Item>
        </Form>
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            账号：admin&nbsp;&nbsp;密码：123456
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default Login; 