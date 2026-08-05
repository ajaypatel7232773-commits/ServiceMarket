import { useEffect, useState, useCallback } from 'react';
import { Badge, Popover, Button, List, Typography, Spin, Empty, Space } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import _get from 'lodash/get';
import {
  getAdminNotifications,
  markAdminNotificationRead,
  markAdminNotificationsReadAll,
} from '../services/api';

const { Text } = Typography;

const formatWhen = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminNotifications();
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
    window.addEventListener('admin-notifications-refresh', handler);
    return () => window.removeEventListener('admin-notifications-refresh', handler);
  }, [load]);

  const markRead = async (id) => {
    try {
      await markAdminNotificationRead(id);
      load();
    } catch {
      /* ignore */
    }
  };

  const markAll = async () => {
    try {
      await markAdminNotificationsReadAll();
      load();
    } catch {
      /* ignore */
    }
  };

  const content = (
    <div style={{ width: 320, maxHeight: 380, overflow: 'auto' }}>
      <Space style={{ marginBottom: 8, width: '100%', justifyContent: 'space-between' }}>
        <Text strong>Notifications</Text>
        {unreadCount > 0 && (
          <Button type="link" size="small" onClick={markAll}>
            Mark all read
          </Button>
        )}
      </Space>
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
            renderItem={(item) => (
              <List.Item
                style={{
                  cursor: item.readAt ? 'default' : 'pointer',
                  background: item.readAt ? undefined : 'rgba(24, 144, 255, 0.06)',
                }}
                onClick={() => {
                  if (!item.readAt) markRead(item._id);
                }}
              >
                <List.Item.Meta
                  title={<Text strong={!item.readAt}>{item.title}</Text>}
                  description={
                    <>
                      <div>{item.message}</div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {formatWhen(item.createdAt)}
                      </Text>
                    </>
                  }
                />
              </List.Item>
            )}
          />
        ))}
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) load();
      }}
      placement="bottomRight"
    >
      <Badge count={unreadCount} size="small" offset={[-2, 2]}>
        <Button type="text" icon={<BellOutlined style={{ fontSize: 20 }} />} aria-label="Notifications" />
      </Badge>
    </Popover>
  );
};

export default NotificationBell;
