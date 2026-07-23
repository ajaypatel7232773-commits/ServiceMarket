import { useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { MobileOutlined, LockOutlined, HomeOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginCustomer } from '../store/slices/authSlice';

const AuthContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f9eb 0%, #e8f5e0 100%);
  padding: 16px;
`;

const FooterRow = styled.div`
  margin-bottom: 0 !important;
  margin-top: clamp(4px, 2vw, 8px) !important;
  text-align: center;
`;

const AuthLink = styled(Link)`
  color: var(--color-primary) !important;
  font-weight: 600;
  text-decoration: none !important;

  &:hover {
    color: var(--color-primary-light) !important;
    text-decoration: none !important;
  }
`;

const AuthCard = styled(Card)`
   width: 100% !important;
   max-width: 360px !important;
   box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
`;

const BackHomeLink = styled(AuthLink)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  font-weight: 600;
`;

const { Text } = Typography;

const MOBILE_REGEX = /^[6-9]\d{9}$/;

const LoginPage = () => {
  const history = useHistory();
  const location = useLocation();
  const dispatch = useDispatch();
  const { token, loading, error } = useSelector((state) => state.auth);

  const [form] = Form.useForm();
  const from = location.state?.from ?? '/';

  useEffect(() => {
    if (token) {
      history.replace(from);
    }
  }, [token, history, from]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleLogin = async (values) => {
    const mobile = String(values.mobile).trim().replace(/\D/g, '').slice(-10);
    const password = values.password;
    try {
      await dispatch(loginCustomer({ mobile, password })).unwrap();
      message.success('Login successful');
      history.replace(from);
    } catch {
      console.error('Login error:');
    }
  };

  if (token) return null;

  return (
    <AuthContainer>
      <AuthCard title="Customer Login"   >
        <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
          Enter your mobile number and password to sign in.
        </Text>

        <Form
          form={form}
          name="customer-login"
          onFinish={handleLogin}
          autoComplete="off"
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="mobile"
            label="Mobile number"
            rules={[
              { required: true, message: 'Enter your mobile number' },
              { pattern: MOBILE_REGEX, message: 'Enter a valid 10-digit mobile number' },
            ]}
          >
            <Input
              prefix={<MobileOutlined />}
              placeholder="10-digit mobile number"
              maxLength={10}
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Enter your password' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password"
              autoComplete="current-password"
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Login
            </Button>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 16, textAlign: 'center' }}>
            <Text type="secondary">Don&apos;t have an account? </Text>
            <AuthLink to="/register">Register</AuthLink>
          </Form.Item>
        </Form>
        <FooterRow>
          <BackHomeLink to="/">
            <HomeOutlined aria-hidden />
            Back to Home
          </BackHomeLink>
        </FooterRow>
      </AuthCard>
    </AuthContainer>
  );
};

export default LoginPage;