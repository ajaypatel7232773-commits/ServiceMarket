import { useState } from 'react';
import { useHistory } from 'react-router-dom';
import styled from 'styled-components';
import { Typography, Button, Avatar, Dropdown, Space, Grid, Drawer } from 'antd';
import { UserOutlined, BookOutlined, LogoutOutlined, MenuOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import _get from 'lodash/get';
import { logout } from '../store/slices/authSlice';
import NotificationBell from './NotificationBell';

const { Text } = Typography;
const { useBreakpoint } = Grid;

const BREAKPOINT_MOBILE = '768px';

const StyledHeader = styled.div`
  position: sticky !important;
  top: 0;
  z-index: 100; 
  padding: 0 24px !important;
  height: 64px !important;
  line-height: 64px !important;
  background: var(--color-white) !important;
  display: flex !important;
  align-items: center !important;
      padding: 0 16px !important;
`;

const HeaderInner = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin: 0 auto;
`;

const Logo = styled.button`
  border: none;
  background: none;
  cursor: pointer;
  padding: 0;
  font-family: var(--font-heading) !important;
  font-size: 22px !important;
  font-weight: 600 !important;
  color: var(--color-primary) !important;
  letter-spacing: 0.02em;

  &:hover {
    color: var(--color-primary-light) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 18px !important;
  }
`;

const NavCenter = styled.nav`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const NavLink = styled(Button).attrs({ type: 'text' })`
  color: var(--color-text) !important;
  font-size: 15px !important;
  padding: 8px 16px !important;
  height: auto !important;
  border-radius: var(--radius);

  &:hover {
    color: var(--color-primary) !important;
    background: rgba(102, 158, 113, 0.08) !important;
  }
`;

const NavRight = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const BtnLogin = styled(Button)`
  background: var(--color-primary) !important;
  border-color: var(--color-primary) !important;
  color: var(--color-white) !important;
  font-weight: 600 !important;

  &:hover {
    background: var(--color-primary-light) !important;
    border-color: var(--color-primary-light) !important;
    color: var(--color-white) !important;
  }
`;

const HamburgerBtn = styled(Button)`
  color: var(--color-text) !important;
  padding: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const UserTrigger = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: var(--radius);
  cursor: pointer;

  &:hover {
    background: rgba(102, 158, 113, 0.08);
  }

  .ant-typography {
    color: var(--color-text) !important;
    font-size: 14px !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .ant-typography {
      display: none;
    }
  }
`;

const DrawerNav = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 0;
`;

const DrawerLink = styled(Button).attrs({ type: 'text', block: true })`
  text-align: left !important;
  height: 48px !important;
  font-size: 16px !important;
  padding: 0 16px !important;
  color: var(--color-text) !important;

  &:hover {
    color: var(--color-primary) !important;
    background: rgba(102, 158, 113, 0.08) !important;
  }
`;

const DrawerAuth = styled.div`
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Header = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const screens = useBreakpoint();
  const isDesktop = screens.md ?? true;

  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    history.push('/');
    setDrawerOpen(false);
  };

  const go = (path) => {
    history.push(path);
    setDrawerOpen(false);
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
      onClick: () => history.push('/profile'),
    },
    {
      key: 'bookings',
      icon: <BookOutlined />,
      label: 'My Bookings',
      onClick: () => history.push('/bookings'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      danger: true,
      onClick: handleLogout,
    },
  ];

  const displayName = _get(user, 'name') || _get(user, 'mobile') || 'Account';

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <>
      <StyledHeader>
        <HeaderInner>
          <Logo
            type="button"
            onClick={() => history.push('/')}
            onKeyDown={(e) => e.key === 'Enter' && history.push('/')}
          >
            QuickServe
          </Logo>

          <NavRight>
            {isDesktop && (
              <NavCenter>
                {navLinks.map(({ label, path }) => (
                  <NavLink key={path} onClick={() => history.push(path)}>
                    {label}
                  </NavLink>
                ))}
              </NavCenter>
            )}
            {token && <NotificationBell />}
            {!isDesktop ? (
              <HamburgerBtn
                type="text"
                icon={<MenuOutlined style={{ fontSize: 20 }} />}
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
              />
            ) : token ? (
              <Dropdown
                menu={{ items: userMenuItems }}
                trigger={['click']}
                placement="bottomRight"
                getPopupContainer={(node) => node.parentElement || document.body}
              >
                <UserTrigger>
                  <Avatar
                    size={36}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-primary)' }}
                  />
                  <Text>{displayName}</Text>
                </UserTrigger>
              </Dropdown>
            ) : (
              <Space size="small">
                <Button onClick={() => history.push('/register')}>Register</Button>
                <BtnLogin type="primary" onClick={() => history.push('/login')}>
                  Login
                </BtnLogin>
              </Space>
            )}
          </NavRight>
        </HeaderInner>
      </StyledHeader>

      <Drawer
        title="Menu"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={280}
        styles={{ body: { paddingTop: 16 } }}
      >
        <DrawerNav>
          {navLinks.map(({ label, path }) => (
            <DrawerLink key={path} onClick={() => go(path)}>
              {label}
            </DrawerLink>
          ))}
        </DrawerNav>
        <DrawerAuth>
          {token ? (
            <>
              <DrawerLink onClick={() => go('/profile')}>Profile</DrawerLink>
              <DrawerLink onClick={() => go('/bookings')}>My Bookings</DrawerLink>
              <Button block danger onClick={handleLogout} icon={<LogoutOutlined />}>
                Logout
              </Button>
            </>
          ) : (
            <Space direction="vertical" style={{ width: '100%' }} size="small">
              <Button block onClick={() => go('/login')}>
                Login
              </Button>
              <Button block type="primary" onClick={() => go('/register')}>
                Register
              </Button>
            </Space>
          )}
        </DrawerAuth>
      </Drawer>
    </>
  );
};

export default Header;
