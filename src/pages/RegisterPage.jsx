import { useState } from 'react';
import { useHistory, Link } from 'react-router-dom';
import styled from 'styled-components';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, MobileOutlined, LockOutlined, MailOutlined, HomeOutlined } from '@ant-design/icons';
import _get from 'lodash/get';
import { customerRegister } from '../services/api';

const { Text } = Typography;

const MOBILE_REGEX = /^[6-9]\d{9}$/;
const BREAKPOINT_SM = '480px';

const PageShell = styled.div`
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f9eb 0%, #e8f5e0 100%);
  padding: clamp(12px, 4vw, 28px);
  padding-top: max(clamp(12px, 4vw, 28px), env(safe-area-inset-top, 0px));
  padding-bottom: max(clamp(12px, 4vw, 28px), env(safe-area-inset-bottom, 0px));
  padding-left: max(clamp(12px, 4vw, 28px), env(safe-area-inset-left, 0px));
  padding-right: max(clamp(12px, 4vw, 28px), env(safe-area-inset-right, 0px));
  box-sizing: border-box;
  width: 100%;
  max-width: 100vw;
  overflow: hidden;
`;

const AuthCard = styled(Card)`
  width: 100%;
  max-width: min(440px, 100%);
  margin: 0 auto;
  flex: 0 1 auto;
  min-height: 0;
  max-height: calc(
    100vh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - clamp(24px, 8vw, 56px)
  );
  max-height: calc(
    100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - clamp(24px, 8vw, 56px)
  );
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
  box-shadow: var(--shadow-md) !important;
  border-radius: var(--radius) !important;

  .ant-card-head {
    flex-shrink: 0;
    border-radius: var(--radius) var(--radius) 0 0 !important;
    padding: clamp(12px, 3vw, 16px) clamp(16px, 4vw, 24px) !important;
    min-height: auto !important;
  }

  .ant-card-head-title {
    font-size: clamp(1.05rem, 3.2vw, 1.28rem) !important;
    font-weight: 600 !important;
    padding: 8px 0 !important;
  }

  /* Scrollable form area (title fixed, body scrolls) */
  .ant-card-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    padding: clamp(16px, 4vw, 28px) !important;
  }

  @media (max-width: ${BREAKPOINT_SM}) {
    max-width: 100%;
  }

  @media (max-width: ${BREAKPOINT_SM}) {
    .ant-input-affix-wrapper,
    .ant-input-affix-wrapper input,
    .ant-input {
      font-size: 16px !important;
    }
  }
`;

const IntroText = styled(Text)`
  display: block !important;
  margin-bottom: clamp(16px, 4vw, 24px) !important;
  font-size: clamp(0.85rem, 2.8vw, 0.95rem) !important;
  line-height: 1.5 !important;
`;

const FooterRow = styled.div`
  margin-bottom: 0 !important;
  margin-top: clamp(14px, 3vw, 18px) !important;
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

const BackHomeLink = styled(AuthLink)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  font-weight: 600;
`;

const RegisterPage = () => {
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleRegister = async (values) => {
    const mobile = String(values.mobile).trim().replace(/\D/g, '').slice(-10);
    setLoading(true);
    try {
      const data = await customerRegister({
        name: values.name?.trim(),
        mobile,
        password: values.password,
        email: values.email?.trim() || undefined,
      });
      if (_get(data, 'success') !== false) {
        message.success('Registration successful. Please login.');
        history.replace('/login');
      } else {
        message.error(_get(data, 'message', 'Registration failed'));
      }
    } catch (err) {
      message.error(
        _get(err, 'response.data.message', _get(err, 'message', 'Registration failed'))
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell>
      <AuthCard title="Create Account">
        <IntroText type="secondary">
          Register with your details to book services.
        </IntroText>

        <Form
          form={form}
          name="customer-register"
          onFinish={handleRegister}
          autoComplete="off"
          layout="vertical"
          size="large"
          requiredMark={false}
        >
          <Form.Item
            name="name"
            label="Full name"
            rules={[{ required: true, message: 'Enter your name' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Your name" autoComplete="name" />
          </Form.Item>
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
              inputMode="numeric"
              autoComplete="tel"
            />
          </Form.Item>
          <Form.Item name="email" label="Email (optional)">
            <Input
              prefix={<MailOutlined />}
              placeholder="Email address"
              type="email"
              autoComplete="email"
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Enter a password' },
              { min: 4, message: 'Password must be at least 4 characters' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password"
              autoComplete="new-password"
            />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="Confirm password"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Confirm your password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Confirm password"
              autoComplete="new-password"
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Register
            </Button>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <FooterRow>
              <Text type="secondary">Already have an account? </Text>
              <AuthLink to="/login">Login</AuthLink>
            </FooterRow>
          </Form.Item>
        </Form>
        <FooterRow>
          <BackHomeLink to="/">
            <HomeOutlined aria-hidden />
            Back to Home
          </BackHomeLink>
        </FooterRow>
      </AuthCard>
    </PageShell>
  );
};

export default RegisterPage;
