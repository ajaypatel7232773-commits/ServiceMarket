import { useEffect, useState, useMemo } from 'react';
import { Typography, Table, Button, Modal, Descriptions, Spin, message, Input, } from 'antd';
import { EyeOutlined, SearchOutlined } from '@ant-design/icons';
import _get from 'lodash/get';
import _map from 'lodash/map';
import _filter from 'lodash/filter';
import _trim from 'lodash/trim';
import _toLower from 'lodash/toLower';
import { getCustomers } from '../services/api';

const { Title } = Typography;

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }) : '-';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailCustomer, setDetailCustomer] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCustomers();
      if (_get(data, 'success') && Array.isArray(_get(data, 'data'))) {
        setCustomers(_map(_get(data, 'data'), (c) => ({ ...c, key: c._id })));
      } else {
        setCustomers([]);
      }
    } catch {
      setError('Failed to load customers');
      message.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleView = (record) => {
    setDetailCustomer(record);
    setDetailOpen(true);
  };

  const filteredCustomers = useMemo(() => {
    const q = _toLower(_trim(searchQuery));
    if (!q) return customers;
    return _filter(customers, (c) => {
      const nameMatch = c.name && _toLower(c.name).includes(q);
      const mobileMatch = c.mobile && _toLower(String(c.mobile)).includes(q);
      const emailMatch = c.email && _toLower(c.email).includes(q);
      return nameMatch || mobileMatch || emailMatch;
    });
  }, [customers, searchQuery]);

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name', width: 160 },
    { title: 'Mobile', dataIndex: 'mobile', key: 'mobile', width: 130 },
    { title: 'Email', dataIndex: 'email', key: 'email', ellipsis: true },
    {
      title: 'Joined Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      render: (val) => formatDate(val),
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} >
          View
        </Button>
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

  if (error) {
    return (
      <div>
        <Title level={4}>Customers</Title>
        <Typography.Text type="danger" style={{ display: 'block', marginTop: 8 }}>
          {error}
        </Typography.Text>
      </div>
    );
  }

  return (
    <div>
      <Title level={4} style={{ margin: 0 }}>Customers</Title>
      <Input
        placeholder="Search by name, mobile or email"
        prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        allowClear
        style={{ marginBottom: 16, marginTop: 16, maxWidth: 400 }}
      />
      <Table
        columns={columns}
        dataSource={filteredCustomers}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (total) => `Total ${total} customers`,
        }}
        scroll={{ x: 700 }}
      />
      <Modal
        title="Customer Details"
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={520}
      >
        {detailCustomer && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Name">{detailCustomer.name || '-'}</Descriptions.Item>
            <Descriptions.Item label="Mobile">{detailCustomer.mobile || '-'}</Descriptions.Item>
            <Descriptions.Item label="Email">{detailCustomer.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="Address">
              {detailCustomer.address || detailCustomer.city
                ? [detailCustomer.address, detailCustomer.city].filter(Boolean).join(', ')
                : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Joined Date">
              {formatDate(detailCustomer.createdAt)}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default AdminCustomers;