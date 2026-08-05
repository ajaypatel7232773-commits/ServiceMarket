import { useEffect, useState, useCallback } from 'react';
import { Typography, Table, Button, Modal, Form, Input, InputNumber, Select, Tag, Space, Popconfirm, Descriptions, Badge, message, } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import _get from 'lodash/get';
import _map from 'lodash/map';
import { getProviders, createProvider, updateProvider, updateProviderStatus, deleteProvider, getServices } from '../services/api';

const { Title } = Typography;

const statusConfig = {
  pending: { color: 'orange', text: 'Pending' },
  approved: { color: 'green', text: 'Approved' },
  rejected: { color: 'red', text: 'Rejected' },
};

const Providers = () => {
  const [providers, setProviders] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailProvider, setDetailProvider] = useState(null);
  const [editingProvider, setEditingProvider] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [form] = Form.useForm();

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const data = await getProviders(params);
      if (_get(data, 'success')) {
        setProviders(_map(_get(data, 'providers', []), (p) => ({ ...p, key: p._id })));
      }
    } catch {
      message.error('Failed to load providers');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const fetchServices = useCallback(async () => {
    try {
      const data = await getServices({ active: 'true' });
      if (_get(data, 'success')) {
        setAllServices(_get(data, 'services', []));
      }
    } catch {
      message.error('Failed to load services');
    }
  }, []);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const openAddModal = () => {
    setEditingProvider(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingProvider(record);
    form.setFieldsValue({
      name: record.name,
      mobile: record.mobile,
      email: record.email,
      address: record.address,
      city: record.city,
      aadharNumber: record.aadharNumber,
      experience: record.experience,
      services: _map(_get(record, 'services', []), (s) => (typeof s === 'object' ? s._id : s)),
    });
    setModalOpen(true);
  };

  const openDetailModal = (record) => {
    setDetailProvider(record);
    setDetailOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      if (editingProvider) {
        const data = await updateProvider(editingProvider._id, values);
        if (_get(data, 'success')) message.success('Provider updated');
      } else {
        const data = await createProvider(values);
        if (_get(data, 'success')) message.success('Provider created');
      }
      setModalOpen(false);
      form.resetFields();
      setEditingProvider(null);
      fetchProviders();
    } catch (err) {
      if (_get(err, 'response.data.error')) {
        message.error(_get(err, 'response.data.error'));
      } else if (!err.errorFields) {
        message.error(_get(err, 'message') || 'Operation failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateProviderStatus(id, status);
      message.success(`Provider ${status}`);
      fetchProviders();
      if (_get(detailProvider, '_id') === id) {
        setDetailProvider((prev) => (prev ? { ...prev, status } : prev));
      }
    } catch {
      message.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProvider(id);
      message.success('Provider deleted');
      fetchProviders();
    } catch {
      message.error('Failed to delete provider');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Mobile',
      dataIndex: 'mobile',
      key: 'mobile',
      width: 130,
    },
    {
      title: 'City',
      dataIndex: 'city',
      key: 'city',
      ellipsis: true,
      render: (city) => city || '-',
    },
    {
      title: 'Services',
      dataIndex: 'services',
      key: 'services',
      ellipsis: true,
      render: (services) =>
        services && services.length > 0
          ? services.map((s) => (
            <Tag key={typeof s === 'object' ? s._id : s} color="blue" style={{ marginBottom: 2 }}>
              {typeof s === 'object' ? s.name : s}
            </Tag>
          ))
          : <span style={{ color: '#aaa' }}>None</span>,
    },
    {
      title: 'Experience',
      dataIndex: 'experience',
      key: 'experience',
      width: 120,
      sorter: (a, b) => (_get(a, 'experience', 0) - _get(b, 'experience', 0)),
      render: (exp) => (exp ? `${exp} yr${exp > 1 ? 's' : ''}` : '-'),
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      width: 80,
      sorter: (a, b) => (_get(a, 'rating', 0) - _get(b, 'rating', 0)),
      render: (r) => (r ? `${r}/5` : '-'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      filters: [
        { text: 'Pending', value: 'pending' },
        { text: 'Approved', value: 'approved' },
        { text: 'Rejected', value: 'rejected' },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const cfg = statusConfig[status] || { color: 'default', text: status };
        return <Tag color={cfg.color}>{cfg.text}</Tag>;
      },
    },
    {
      title: 'Online',
      dataIndex: 'isOnline',
      key: 'isOnline',
      width: 80,
      render: (isOnline) => (
        <Badge status={isOnline ? 'success' : 'default'} text={isOnline ? 'Yes' : 'No'} />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 110,
      render: (_, record) => (
        <Space size="small" wrap>
          <Button type="link" icon={<EyeOutlined />} size="small" onClick={() => openDetailModal(record)} />
          <Button type="link" icon={<EditOutlined />} size="small" onClick={() => openEditModal(record)} />
          {record.status === 'pending' && (
            <>
              <Button
                type="link"
                size="small"
                style={{ color: '#52c41a' }}
                icon={<CheckCircleOutlined />}
                onClick={() => handleStatusChange(record._id, 'approved')}
              />
              <Button
                type="link"
                danger
                size="small"
                icon={<CloseCircleOutlined />}
                onClick={() => handleStatusChange(record._id, 'rejected')}
              />
            </>
          )}
          <Popconfirm title="Delete this provider?" onConfirm={() => handleDelete(record._id)} okText="Yes" cancelText="No">
            <Button type="link" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Providers</Title>
        <Space>
          <Select
            placeholder="Filter by status"
            allowClear
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            style={{ width: 160 }}
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
            Add Provider
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={providers}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: false, showTotal: (t) => `Total ${t} providers` }}
        size="middle"
        bordered
        scroll={{ x: 1000 }}
      />

      {/* Add / Edit Modal */}
      <Modal
        title={editingProvider ? 'Edit Provider' : 'Add New Provider'}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
          setEditingProvider(null);
        }}
        onOk={handleSubmit}
        confirmLoading={submitting}
        okText={editingProvider ? 'Update' : 'Create'}
        width={580}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" size="large">
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="name"
              label="Name"
              rules={[{ required: true, message: 'Enter provider name' }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="Full name" />
            </Form.Item>
            <Form.Item
              name="mobile"
              label="Mobile"
              rules={[{ required: true, message: 'Enter mobile number' }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="10-digit mobile" />
            </Form.Item>
          </div>

          <Form.Item name="email" label="Email">
            <Input placeholder="email@example.com" />
          </Form.Item>

          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="address" label="Address" style={{ flex: 1 }}>
              <Input placeholder="Full address" />
            </Form.Item>
            <Form.Item name="city" label="City" style={{ flex: 1 }}>
              <Input placeholder="City" />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="aadharNumber" label="Aadhar Number" style={{ flex: 1 }}>
              <Input placeholder="12-digit Aadhar" />
            </Form.Item>
            <Form.Item name="experience" label="Experience (years)" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
          </div>

          <Form.Item name="services" label="Services Offered">
            <Select
              mode="multiple"
              placeholder="Select services"
              options={allServices.map((s) => ({ value: s._id, label: `${s.name} (${s.category})` }))}
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        title="Provider Details"
        open={detailOpen}
        onCancel={() => {
          setDetailOpen(false);
          setDetailProvider(null);
        }}
        footer={
          detailProvider?.status === 'pending' ? (
            <Space>
              <Button
                type="primary"
                style={{ background: '#52c41a', borderColor: '#52c41a' }}
                icon={<CheckCircleOutlined />}
                onClick={() => {
                  handleStatusChange(detailProvider._id, 'approved');
                  setDetailOpen(false);
                }}
              >
                Approve
              </Button>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => {
                  handleStatusChange(detailProvider._id, 'rejected');
                  setDetailOpen(false);
                }}
              >
                Reject
              </Button>
            </Space>
          ) : null
        }
        width={600}
        destroyOnHidden
      >
        {detailProvider && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="Name">{detailProvider.name}</Descriptions.Item>
            <Descriptions.Item label="Mobile">{detailProvider.mobile}</Descriptions.Item>
            <Descriptions.Item label="Email">{detailProvider.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="City">{detailProvider.city || '-'}</Descriptions.Item>
            <Descriptions.Item label="Address" span={2}>{detailProvider.address || '-'}</Descriptions.Item>
            <Descriptions.Item label="Aadhar">{detailProvider.aadharNumber || '-'}</Descriptions.Item>
            <Descriptions.Item label="Experience">
              {detailProvider.experience ? `${detailProvider.experience} years` : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={statusConfig[detailProvider.status]?.color}>
                {statusConfig[detailProvider.status]?.text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Online">
              <Badge
                status={detailProvider.isOnline ? 'success' : 'default'}
                text={detailProvider.isOnline ? 'Online' : 'Offline'}
              />
            </Descriptions.Item>
            <Descriptions.Item label="Rating">{detailProvider.rating ? `${detailProvider.rating}/5` : '-'}</Descriptions.Item>
            <Descriptions.Item label="Bookings">{detailProvider.totalBookings ?? 0}</Descriptions.Item>
            <Descriptions.Item label="Earnings">
              ₹{(detailProvider.totalEarnings ?? 0).toLocaleString('en-IN')}
            </Descriptions.Item>
            <Descriptions.Item label="Services" span={2}>
              {detailProvider.services && detailProvider.services.length > 0
                ? detailProvider.services.map((s) => (
                  <Tag key={typeof s === 'object' ? s._id : s} color="blue" style={{ marginBottom: 4 }}>
                    {typeof s === 'object' ? s.name : s}
                  </Tag>
                ))
                : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Registered" span={2}>
              {detailProvider.createdAt
                ? new Date(detailProvider.createdAt).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
                : '-'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default Providers;