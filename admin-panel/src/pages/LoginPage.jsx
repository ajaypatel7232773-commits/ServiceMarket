import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Modal, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import _get from 'lodash/get';
import { useAuth } from '../context/AuthContext';
import { adminLogin, adminForgotPassword } from '../services/api';

const LoginPage = () => {
  const [form] = Form.useForm();
  const [forgotForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const { mobile, password } = values;
      const data = await adminLogin(mobile, password);
      if (_get(data, 'success') && _get(data, 'admin')) {
        login(_get(data, 'admin'));
        message.success('Login successful');
        navigate('/dashboard', { replace: true });
      } else {
        message.error(_get(data, 'error') || 'Login failed');
      }
    } catch (err) {
      const msg = _get(err, 'response.data.error') || _get(err, 'message') || 'Login failed';
      message.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    try {
      const values = await forgotForm.validateFields();
      setForgotLoading(true);
      const data = await adminForgotPassword(values.mobile, values.newPassword);
      if (_get(data, 'success')) {
        message.success('Password reset successfully. Please login with your new password.');
        setForgotOpen(false);
        forgotForm.resetFields();
        form.setFieldsValue({ mobile: values.mobile, password: '' });
      } else {
        message.error(_get(data, 'error') || 'Password reset failed');
      }
    } catch (err) {
      if (_get(err, 'response.data.error')) {
        message.error(_get(err, 'response.data.error'));
      } else if (err.errorFields) {
      } else {
        message.error(_get(err, 'message') || 'Password reset failed');
      }
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
      }}
    >
      <Card
        title="Admin Login"
        style={{ width: 360, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
      >
        <Form
          form={form}
          name="admin-login"
          onFinish={handleLogin}
          autoComplete="off"
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="mobile"
            rules={[{ required: true, message: 'Enter mobile number' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Mobile number" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Enter password' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Login
            </Button>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="link"
              block
              onClick={() => setForgotOpen(true)}
            >
              Forgot Password?
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* Forgot Password Modal */}
      <Modal
        title="Reset Password"
        open={forgotOpen}
        onCancel={() => {
          setForgotOpen(false);
          forgotForm.resetFields();
        }}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={forgotForm}
          layout="vertical"
          size="large"
          onFinish={handleForgotPassword}
        >
          <Form.Item
            name="mobile"
            label="Registered Mobile Number"
            rules={[{ required: true, message: 'Enter your registered mobile number' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Mobile number" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[
              { required: true, message: 'Enter new password' },
              { min: 4, message: 'Password must be at least 4 characters' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="New password" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="Confirm New Password"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Confirm your new password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Confirm new password" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block loading={forgotLoading}>
              Reset Password
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LoginPage;