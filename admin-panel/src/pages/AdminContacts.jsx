import { useEffect, useState, useMemo } from 'react';
import { Typography, Table, Button, Modal, Descriptions, Spin, Tag, Space, Select, message } from 'antd';
import { EyeOutlined, CheckOutlined, RollbackOutlined } from '@ant-design/icons';
import { getContacts, updateContactStatus } from '../services/api';

const { Title } = Typography;

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    : '-';

const statusConfig = {
  new: { color: 'orange', text: 'New' },
  resolved: { color: 'green', text: 'Resolved' },
};

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'resolved', label: 'Resolved' },
];

const AdminContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailContact, setDetailContact] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const data = await getContacts();
      if (data?.success && Array.isArray(data.contacts)) {
        setContacts(data.contacts.map((c) => ({ ...c, key: c._id })));
      } else {
        setContacts([]);
      }
    } catch {
      message.error('Failed to load contact messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleView = (record) => {
    setDetailContact(record);
    setDetailOpen(true);
  };

  const handleStatusChange = async (record, newStatus) => {
    if (!record?._id || !['new', 'resolved'].includes(newStatus)) return;
    setUpdatingId(record._id);
    try {
      await updateContactStatus(record._id, newStatus);
      message.success(newStatus === 'resolved' ? 'Marked as resolved' : 'Marked as new');
      const updated = { ...record, status: newStatus };
      setContacts((prev) =>
        prev.map((c) => (c._id === record._id ? { ...updated, key: updated._id } : c))
      );
      if (detailContact?._id === record._id) {
        setDetailContact(updated);
      }
    } catch {
      message.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredContacts = useMemo(() => {
    if (!statusFilter) return contacts;
    return contacts.filter((c) => c.status === statusFilter);
  }, [contacts, statusFilter]);

  const columns = [
    { title: 'Name', dataIndex: 'fullName', key: 'fullName', width: 140, ellipsis: true },
    { title: 'Mobile', dataIndex: 'mobile', key: 'mobile', width: 120 },
    { title: 'Email', dataIndex: 'email', key: 'email', ellipsis: true },
    { title: 'Subject', dataIndex: 'subject', key: 'subject', ellipsis: true },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      render: (val) => formatDate(val),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const cfg = statusConfig[status] || { color: 'default', text: status };
        return <Tag color={cfg.color}>{cfg.text}</Tag>;
      },
    },
    {
      title: 'Action',
      key: 'action',
      width: 220,
      render: (_, record) => (
        <Space size="small" wrap>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)}>
            View
          </Button>
          {record.status === 'new' ? (
            <Button
              type="link"
              size="small"
              icon={<CheckOutlined />}
              loading={updatingId === record._id}
              onClick={() => handleStatusChange(record, 'resolved')}
            >
              Resolve
            </Button>
          ) : (
            <Button
              type="link"
              size="small"
              icon={<RollbackOutlined />}
              loading={updatingId === record._id}
              onClick={() => handleStatusChange(record, 'new')}
            >
              Mark as New
            </Button>
          )}
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 48 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <Title level={4} style={{ margin: 0 }}>
          Contact Messages
        </Title>
        <Select
          placeholder="Filter by status"
          allowClear
          value={statusFilter || undefined}
          onChange={(v) => setStatusFilter(v || '')}
          options={STATUS_FILTER_OPTIONS}
          style={{ width: 160 }}
        />
      </div>
      <Table
        columns={columns}
        dataSource={filteredContacts}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (total) => `Total ${total} messages`,
        }}
        scroll={{ x: 900 }}
      />
      <Modal
        title="Message Details"
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={520}
      >
        {detailContact && (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Full name">{detailContact.fullName || '-'}</Descriptions.Item>
              <Descriptions.Item label="Mobile">{detailContact.mobile || '-'}</Descriptions.Item>
              <Descriptions.Item label="Email">{detailContact.email || '-'}</Descriptions.Item>
              <Descriptions.Item label="Subject">{detailContact.subject || '-'}</Descriptions.Item>
              <Descriptions.Item label="Message">{detailContact.message || '-'}</Descriptions.Item>
              <Descriptions.Item label="Date">{formatDate(detailContact.createdAt)}</Descriptions.Item>
              <Descriptions.Item label="Status">
                {(() => {
                  const cfg = statusConfig[detailContact.status] || {
                    color: 'default',
                    text: detailContact.status,
                  };
                  return <Tag color={cfg.color}>{cfg.text}</Tag>;
                })()}
              </Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: 16 }}>
              {detailContact.status === 'new' ? (
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={updatingId === detailContact._id}
                  onClick={() => handleStatusChange(detailContact, 'resolved')}
                >
                  Mark as Resolved
                </Button>
              ) : (
                <Button
                  icon={<RollbackOutlined />}
                  loading={updatingId === detailContact._id}
                  onClick={() => handleStatusChange(detailContact, 'new')}
                >
                  Mark as New
                </Button>
              )}
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default AdminContacts;