import { useEffect, useState, useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import { Badge, Popover, Button, List, Typography, Spin, Empty, Space, Grid, Drawer } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import _get from 'lodash/get';
import {
  getCustomerNotifications,
  markCustomerNotificationRead,
  clearCustomerNotifications,
} from '../services/api';

const { Text } = Typography;
const { useBreakpoint } = Grid;

const formatWhen = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

const getBookingId = (item) => {
  const booking = _get(item, 'booking');
  if (!booking) return null;
  if (typeof booking === 'object') return _get(booking, '_id') || null;
  return booking;
};

const formatBookingNumber = (bookingId) => {
  if (!bookingId) return null;
  return `#${String(bookingId).slice(-8).toUpperCase()}`;
};

const NotificationBell = () => {
  const history = useHistory();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCustomerNotifications();
      setNotifications(_get(data, 'notifications', []) || []);
      setUnreadCount(Number(_get(data, 'unreadCount', 0)) || 0);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const handler = () => {
      load();
    };
    window.addEventListener('customer-notifications-refresh', handler);
    return () => window.removeEventListener('customer-notifications-refresh', handler);
  }, [load]);

  const markRead = async (id) => {
    try {
      await markCustomerNotificationRead(id);
      load();
    } catch {
      /* ignore */
    }
  };

  const clearAll = async () => {
    try {
      await clearCustomerNotifications();
      setNotifications([]);
      setUnreadCount(0);
    } catch {
      /* ignore */
    }
  };

  const clearButton =
    notifications.length > 0 ? (
      <Button type="link" size="small" onClick={clearAll}>
        Clear
      </Button>
    ) : null;

  const handleNotificationClick = async (item) => {
    const bookingId = getBookingId(item);
    if (!bookingId) return;

    if (!item.readAt) {
      await markRead(item._id);
    }

    setOpen(false);
    history.push(`/bookings?booking=${bookingId}`);
  };

  const notificationList = (
    <>
      {loading && (
        <div style={{ textAlign: 'center', padding: 16 }}>
          <Spin size="small" />
        </div>
      )}
      {!loading &&
        (!notifications.length ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No notifications yet" />
        ) : (
          <List
            size="small"
            dataSource={notifications}
            renderItem={(item) => {
              const bookingId = getBookingId(item);
              const bookingNumber = formatBookingNumber(bookingId);
              return (
                <List.Item
                  style={{
                    cursor: bookingId ? 'pointer' : 'default',
                    background: item.readAt ? undefined : 'rgba(102, 158, 113, 0.08)',
                    borderRadius: 'var(--radius)',
                    padding: '12px 8px',
                  }}
                  onClick={() => handleNotificationClick(item)}
                >
                  <List.Item.Meta
                    title={
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          width: '100%',
                        }}
                      >
                        <Text strong={!item.readAt} style={{ color: 'var(--color-text)' }}>
                          {item.title}
                        </Text>
                        {bookingNumber && (
                          <Text
                            type="secondary"
                            style={{
                              fontSize: 12,
                              fontFamily: 'monospace',
                              flexShrink: 0,
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            {bookingNumber}
                          </Text>
                        )}
                      </div>
                    }
                    description={
                      <>
                        <div style={{ color: 'var(--color-text-muted)' }}>{item.message}</div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {formatWhen(item.createdAt)}
                        </Text>
                      </>
                    }
                  />
                </List.Item>
              );
            }}
          />
        ))}
    </>
  );

  const bellButton = (
    <Badge count={unreadCount} size="small" offset={[-2, 2]}>
      <Button
        type="text"
        icon={<BellOutlined style={{ fontSize: 20, color: 'var(--color-text)' }} />}
        aria-label="Notifications"
        onClick={isMobile ? () => { setOpen(true); load(); } : undefined}
      />
    </Badge>
  );

  if (isMobile) {
    return (
      <>
        {bellButton}
        <Drawer
          title="Notifications"
          placement="right"
          open={open}
          onClose={() => setOpen(false)}
          width="min(360px, calc(100vw - 16px))"
          destroyOnClose={false}
          styles={{ body: { padding: '8px 12px' } }}
          extra={clearButton}
        >
          {notificationList}
        </Drawer>
      </>
    );
  }

  const popoverContent = (
    <div style={{ width: 'min(320px, calc(100vw - 24px))', maxHeight: 380, overflow: 'auto' }}>
      <Space
        style={{
          marginBottom: 8,
          width: '100%',
          justifyContent: 'space-between',
        }}
      >
        <Text strong style={{ color: 'var(--color-text)' }}>
          Notifications
        </Text>
        {clearButton}
      </Space>
      {notificationList}
    </div>
  );

  return (
    <Popover
      content={popoverContent}
      trigger="click"
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) load();
      }}
      placement="bottomRight"
      overlayStyle={{ maxWidth: 'calc(100vw - 16px)' }}
      autoAdjustOverflow
    >
      {bellButton}
    </Popover>
  );
};

export default NotificationBell;
