import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import styled from 'styled-components';
import { Card, Avatar, Button, Modal, Form, Input, Descriptions, message } from 'antd';
import { UserOutlined, EditOutlined, LockOutlined, LogoutOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import _get from 'lodash/get';
import { logout, updateUser } from '../store/slices/authSlice';
import { getCustomerProfile, updateCustomerProfile, changeCustomerPassword } from '../services/api';

const BREAKPOINT_MOBILE = '768px';
const CARD_RADIUS = '16px';

const PageWrap = styled.div`
  padding: 20px 24px 0px;
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px 0px;
  }
`;

const HeaderCard = styled(Card)`
  border-radius: ${CARD_RADIUS} !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  margin-bottom: 20px;
  border: 1px solid rgba(0, 0, 0, 0.06);

  .ant-card-body {
    padding: 32px 24px;
  }
  .profile-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 24px;
  }
  .profile-avatar {
    flex-shrink: 0;
  }
  .profile-info {
    flex: 1;
    min-width: 0;
  }
  .profile-name {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--color-text);
    margin-bottom: 8px !important;
  }
  .profile-meta {
    font-size: 0.95rem;
    color: var(--color-text-muted);
    margin-bottom: 4px;
  }
  .edit-btn-wrap {
    flex-shrink: 0;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .ant-card-body {
      padding: 24px 20px;
    }
    .profile-header {
      flex-direction: column;
      text-align: center;
    }
    .edit-btn-wrap {
      width: 100%;
    }
    .edit-btn-wrap .ant-btn {
      width: 100%;
    }
  }
`;

const SectionCard = styled(Card)`
  border-radius: ${CARD_RADIUS} !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  margin-bottom: 32px;
  border: 1px solid rgba(0, 0, 0, 0.06);

  .ant-card-head {
    font-weight: 600;
    border-radius: ${CARD_RADIUS} ${CARD_RADIUS} 0 0;
  }
  .ant-card-body {
    padding: 24px;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .ant-card-body {
      padding: 20px 16px;
    }
  }
`;

const BtnPrimary = styled(Button)`
  background:var(--color-primary) !important;
  border-color:var(--color-primary) !important;
  color: var(--color-white) !important;
  font-weight: 600 !important;

  &:hover {
    background:var(--color-primary) !important;
    border-color:var(--color-primary) !important;
    color: var(--color-white) !important;
  }
`;

const ProfilePage = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);

  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  // const [bookingCount, setBookingCount] = useState(null);

  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    if (!token) {
      history.replace('/login');
      return;
    }
    if (token && !user) {
      setProfileLoading(true);
      getCustomerProfile().then((res) => {
          const profileUser = _get(res, 'user') ?? _get(res, 'data');
          if (profileUser) dispatch(updateUser(profileUser));
        })
        .catch((err) => {
          const status = _get(err, 'response.status');
          const msg = _get(err, 'response.data.message') || _get(err, 'message') || 'Failed to load profile';
          if (status === 401) {
            dispatch(logout());
            history.replace('/login');
            message.error('Session expired. Please log in again.');
          } else {
            message.error(msg);
          }
        })
        .finally(() => setProfileLoading(false));
    }
    // if (token && user) {
    //   getCustomerBookings({}).then((res) => {
    //     const list = _get(res, 'bookings') ?? _get(res, 'data') ?? [];
    //     setBookingCount(Array.isArray(list) ? list.length : 0);
    //   }).catch(() => { });
    // }
  }, [token, user, dispatch, history]);

  const openEdit = () => {
    form.setFieldsValue({
      name: _get(user, 'name') ?? '',
      mobile: _get(user, 'mobile') ?? '',
      email: _get(user, 'email') ?? '',
      address: _get(user, 'address') ?? '',
    });
    setEditOpen(true);
  };

  const onSaveProfile = async () => {
    try {
      const values = await form.validateFields();
      setSaveLoading(true);
      const res = await updateCustomerProfile({
        name: values.name,
        email: values.email,
        address: values.address,
      });
      if (_get(res, 'user')) dispatch(updateUser(_get(res, 'user')));
      message.success(_get(res, 'message') || 'Profile updated successfully');
      setEditOpen(false);
    } catch (e) {
      if (e?.errorFields) return;
      message.error(_get(e, 'response.data.message') || _get(e, 'message') || 'Failed to update profile');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    history.push('/');
  };

  const openChangePassword = () => {
    passwordForm.resetFields();
    setPasswordOpen(true);
  };

  const onChangePassword = async () => {
    try {
      const values = await passwordForm.validateFields();
      setPasswordLoading(true);
      await changeCustomerPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success('Password changed successfully');
      setPasswordOpen(false);
      passwordForm.resetFields();
    } catch (e) {
      if (_get(e, 'errorFields')) return;
      message.error(_get(e, 'response.data.message') || _get(e, 'message') || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!token) return null;

  // const joinedDate = _get(user, 'createdAt')
  //   ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
  //   : '—';

  return (
    <PageWrap>
      <HeaderCard>
        <div className="profile-header">
          <div className="profile-avatar">
            <Avatar
              size={80}
              icon={<UserOutlined />}
              style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}
            />
          </div>
          <div className="profile-info">
            <div className="profile-name">
              {profileLoading ? 'Loading...' : (user?.name || 'Customer')}
            </div>
            {user?.mobile && <div className="profile-meta">{user.mobile}</div>}
            {user?.email && <div className="profile-meta">{user.email}</div>}
          </div>
          <div className="edit-btn-wrap">
            <BtnPrimary type="primary" icon={<EditOutlined />} onClick={openEdit} className="edit-btn">
              Edit Profile
            </BtnPrimary>
          </div>
        </div>
      </HeaderCard>

     {/* <SectionCard title="Account Information">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="Account Type">Customer</Descriptions.Item>
          <Descriptions.Item label="Joined Date">{joinedDate}</Descriptions.Item>
          {bookingCount != null && (
            <Descriptions.Item label="Total Bookings">{bookingCount}</Descriptions.Item>
          )}
          {user?.walletBalance != null && (
            <Descriptions.Item label="Wallet Balance">₹{Number(user.walletBalance).toLocaleString()}</Descriptions.Item>
          )}
        </Descriptions>
      </SectionCard> */}

      <SectionCard title="Security">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Button icon={<LockOutlined />} onClick={openChangePassword}>
            Change Password
          </Button>
          <Button type="primary" danger icon={<LogoutOutlined />} onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </SectionCard>

      <Modal
        title="Change Password"
        open={passwordOpen}
        onCancel={() => setPasswordOpen(false)}
        footer={null}
        destroyOnClose
        width={400}
      >
        <Form form={passwordForm} layout="vertical" onFinish={onChangePassword}>
          <Form.Item
            name="currentPassword"
            label="Current Password"
            rules={[{ required: true, message: 'Enter your current password' }]}
          >
            <Input.Password placeholder="Current password" size="large" autoComplete="current-password" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[
              { required: true, message: 'Enter new password' },
              { min: 6, message: 'Password must be at least 6 characters' },
            ]}
          >
            <Input.Password placeholder="New password" size="large" autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="Confirm New Password"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Confirm your new password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                  return Promise.reject(new Error('Passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm new password" size="large" autoComplete="new-password" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Button onClick={() => setPasswordOpen(false)}>Cancel</Button>
              <BtnPrimary type="primary" htmlType="submit" loading={passwordLoading}>
                Change Password
              </BtnPrimary>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Edit Profile"
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        footer={null}
        destroyOnClose
        width={440}
      >
        <Form form={form} layout="vertical" onFinish={onSaveProfile}>
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter your name' }]}
          >
            <Input placeholder="Your name" size="large" />
          </Form.Item>
          <Form.Item name="mobile" label="Mobile">
            <Input placeholder="Mobile" size="large" disabled />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ type: 'email', message: 'Please enter a valid email' }]}
          >
            <Input placeholder="your@email.com" size="large" type="email" />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input.TextArea placeholder="Address" rows={3} size="large" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Button onClick={() => setEditOpen(false)}>Cancel</Button>
              <BtnPrimary type="primary" htmlType="submit" loading={saveLoading}>
                Save
              </BtnPrimary>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </PageWrap>
  );
};

export default ProfilePage;