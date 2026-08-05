import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button } from 'antd';
import { DashboardOutlined, AppstoreOutlined, TeamOutlined, CalendarOutlined, UserOutlined, MailOutlined, LogoutOutlined } from '@ant-design/icons';
import _get from 'lodash/get';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../socket/socketClient';
import NotificationBell from '../components/NotificationBell';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/services', icon: <AppstoreOutlined />, label: 'Services' },
  { key: '/providers', icon: <TeamOutlined />, label: 'Providers' },
  { key: '/bookings', icon: <CalendarOutlined />, label: 'Bookings' },
  { key: '/customers', icon: <UserOutlined />, label: 'Customers' },
  { key: '/contacts', icon: <MailOutlined />, label: 'Contact Messages' },
];

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, logout } = useAuth();

  useEffect(() => {
    if (!admin) {
      getSocket().disconnect();
      return undefined;
    }
    const socket = getSocket();
    const joinAdmin = () => {
      socket.emit('joinAdmin');
    };
    const onNewBooking = () => {
      window.dispatchEvent(new CustomEvent('admin-notifications-refresh'));
    };
    socket.on('connect', joinAdmin);
    socket.on('newBooking', onNewBooking);
    if (!socket.connected) {
      socket.connect();
    } else {
      joinAdmin();
    }
    return () => {
      socket.off('connect', joinAdmin);
      socket.off('newBooking', onNewBooking);
      socket.disconnect();
    };
  }, [admin]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="light"
        width={220}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            paddingLeft: collapsed ? 0 : 24,
            fontWeight: 600,
            fontSize: 16,
          }}
        >
          {collapsed ? 'Admin' : 'Admin Panel'}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ height: 'calc(100vh - 64px)', borderRight: 0 }}
        />
      </Sider>
      <Layout
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            height: '100vh',
          }}
        >
          <Header
            style={{
              flexShrink: 0,
              padding: '0 24px',
              background: '#fff',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: 16, color: '#666' }}>Services Marketplace</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <NotificationBell />
              {_get(admin, 'mobile') && (
                <span style={{ fontSize: 14, color: '#888' }}>{_get(admin, 'mobile')}</span>
              )}
              <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </Header>
          <Content
            style={{
              flex: 1,
              margin: 24,
              background: '#fff',
              padding: 24,
              minHeight: 0,
              overflow: 'auto',
              scrollbarWidth: 'thin',
            }}
          >
            <Outlet />
          </Content>
        </Layout>
    </Layout>
  );
};

export default AdminLayout;