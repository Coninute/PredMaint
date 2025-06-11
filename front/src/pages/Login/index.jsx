import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, Row, Col, App } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { fetchLogin, fetchCaptchaImage } from '@/api/login';
import './login.css';

const { Title, Text } = Typography;

const Login = () => {
  const [loading, setLoading] = useState(false);
  // 验证码
  const [uuid, setUuid] = useState('');
  // 验证码图片
  const [captcha, setCaptcha] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { message: messageApi } = App.useApp();

  // 获取验证码
  const refreshCaptcha = async () => {
    try {
      const res = await fetchCaptchaImage();
      if (res.code === 200) {
        setUuid(res.uuid);
        setCaptcha(`data:image/jpeg;base64,${res.img}`);
      } else {
        messageApi.error(res.msg || '获取验证码失败');
      }
    } catch (error) {
      messageApi.error('获取验证码失败');
    }
  };

  useEffect(() => {
    refreshCaptcha();
  }, []);

  // 登录
  const onFinish = async (values) => {
    console.log('Login values:', values);
    try {
      setLoading(true);
      const res = await fetchLogin({
        username: values.username,
        password: values.password,
        code: values.captcha,
        uuid: uuid,
      });

      console.log('Login response:', res); // 添加响应日志

      if (res.code === 200) {
        // 设置token
        if (res.token) {
          localStorage.setItem('token', res.token);
          const token = localStorage.getItem('token');
          console.log('token:', token);
          message.success('登录成功');
          // 使用 replace 模式进行导航，防止用户返回到登录页
          navigate('/', { replace: true });
        } else {
          messageApi.error('登录失败：未获取到token');
          refreshCaptcha();
        }
      } else {
        messageApi.error(res.msg || '登录失败');
        refreshCaptcha();
      }
    } catch (error) {
      console.error('Login error:', error); // 添加错误日志
      messageApi.error('登录失败，请稍后重试');
      refreshCaptcha();
    } finally {
      setLoading(false);
    }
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
          <Form.Item
            name="captcha"
            rules={[{ required: true, message: '请输入验证码' }]}
          >
            <Row gutter={8}>
              <Col span={16}>
                <Input
                  placeholder="验证码"
                  size="large"
                  className="no-focus-effect"
                  style={{ borderRadius: 8 }}
                />
              </Col>
              <Col span={8}>
                <div
                  style={{
                    height: 40,
                    cursor: 'pointer',
                    borderRadius: 8,
                    overflow: 'hidden'
                  }}
                  onClick={refreshCaptcha}
                >
                  <img
                    src={captcha}
                    alt="验证码"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </div>
              </Col>
            </Row>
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
            账号：admin&nbsp;&nbsp;密码：admin123
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default Login; 