import { useEffect, useState, useCallback, useMemo } from 'react';
import styled from 'styled-components';
import { Typography, Table, Button, Modal, Form, Input, InputNumber, Select, Switch, Tag, Space, Popconfirm, message, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, UploadOutlined } from '@ant-design/icons';
import _filter from 'lodash/filter';
import _get from 'lodash/get';
import _toLower from 'lodash/toLower';
import _trim from 'lodash/trim';
import _map from 'lodash/map';
import { getServices, createService, updateService, deleteService, toggleService, API_BASE } from '../services/api';

const { Title } = Typography;

const ModalScrollBody = styled.div`
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 8px;

  /* Same scrollbar as reference: light grey track, darker grey thumb */
  scrollbar-width: thin;
  scrollbar-color: #bfbfbf #f0f0f0;

  &::-webkit-scrollbar {
    width: 12px;
  }
  &::-webkit-scrollbar-track {
    background: #f0f0f0;
    border-radius: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: #bfbfbf;
    border-radius: 6px;
    border: 2px solid #f0f0f0;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #999;
  }
  &::-webkit-scrollbar-button {
    display: block;
    height: 4px;
    background: #f0f0f0;
  }
`;

const CATEGORIES = [
  { value: 'electrical', label: 'Electrical' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'ac_appliances', label: 'AC & Appliances' },
  { value: 'ro_water', label: 'RO & Water' },
  { value: 'carpentry', label: 'Carpentry' },
  { value: 'painting', label: 'Painting' },
  { value: 'other', label: 'Other' },
];

const UNITS = [
  { value: 'per_hour', label: 'Per Hour' },
  { value: 'per_day', label: 'Per Day' },
  { value: 'per_visit', label: 'Per Visit' },
  { value: 'per_trip', label: 'Per Trip' },
  { value: 'per_kg', label: 'Per Kg' },
  { value: 'fixed', label: 'Fixed' },
];

const categoryColors = {
  electrical: 'blue',
  plumbing: 'cyan',
  ac_appliances: 'orange',
  ro_water: 'geekblue',
  carpentry: 'volcano',
  painting: 'purple',
  other: 'default',
};

const CATEGORY_VALUES = _map(CATEGORIES, 'value');
const normalizeCategory = (val) => (val && CATEGORY_VALUES.includes(val) ? val : 'other');

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [form] = Form.useForm();

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getServices();
      if (_get(data, 'success')) {
        setServices(_map(_get(data, 'services', []), (s) => ({ ...s, key: s._id })));
      }
    } catch (err) {
      message.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const openAddModal = () => {
    setEditingService(null);
    setImageFile(null);
    form.resetFields();
    form.setFieldsValue({ unit: 'fixed' });
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingService(record);
    setImageFile(null);
    form.setFieldsValue({
      name: record.name,
      description: record.description,
      category: normalizeCategory(record.category),
      price: record.price,
      unit: record.unit,
    });
    setModalOpen(true);
  };

  const buildFormData = (values) => {
    const formData = new FormData();
    formData.append('name', values.name ?? '');
    formData.append('description', values.description ?? '');
    formData.append('category', values.category ?? '');
    formData.append('price', String(values.price ?? 0));
    formData.append('unit', values.unit ?? 'fixed');
    if (editingService) {
      formData.append('isActive', String(editingService.isActive !== false));
    }
    if (imageFile && imageFile.originFileObj) {
      formData.append('image', imageFile.originFileObj);
    }
    return formData;
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const formData = buildFormData(values);
      if (editingService) {
        const data = await updateService(editingService._id, formData);
        if (_get(data, 'success')) {
          message.success('Service updated');
        }
      } else {
        const data = await createService(formData);
        if (_get(data, 'success')) {
          message.success('Service created');
        }
      }
      setModalOpen(false);
      form.resetFields();
      setEditingService(null);
      setImageFile(null);
      fetchServices();
    } catch (err) {
      if (_get(err, 'response.data.error')) {
        message.error(_get(err, 'response.data.error'));
      } else if (!err.errorFields) {
        message.error('Operation failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteService(id);
      message.success('Service deleted');
      fetchServices();
    } catch (err) {
      message.error('Failed to delete service');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleService(id);
      fetchServices();
    } catch (err) {
      message.error('Failed to toggle status');
    }
  };

  const getCategoryLabel = (val) => {
    const cat = CATEGORIES.find((c) => c.value === val);
    return cat ? cat.label : val;
  };

  const filteredServices = useMemo(() => {
    const q = _toLower(_trim(searchQuery));
    if (!q) return services;
    return _filter(services, (s) => {
      const nameMatch = s.name && _toLower(s.name).includes(q);
      const descMatch = s.description && _toLower(s.description).includes(q);
      const categoryLabel = getCategoryLabel(s.category);
      const categoryMatch = categoryLabel && _toLower(categoryLabel).includes(q);
      const categoryValueMatch = s.category && _toLower(s.category).includes(q);
      return nameMatch || descMatch || categoryMatch || categoryValueMatch;
    });
  }, [services, searchQuery]);

  const getUnitLabel = (val) => {
    const u = UNITS.find((x) => x.value === val);
    return u ? u.label : val;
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
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      filters: CATEGORIES.map((c) => ({ text: c.label, value: c.value })),
      onFilter: (value, record) =>
        value === 'other'
          ? normalizeCategory(record.category) === 'other'
          : record.category === value,
      render: (cat) => {
        const normalized = normalizeCategory(cat);
        return (
          <Tag color={categoryColors[normalized] || 'default'}>{getCategoryLabel(cat)}</Tag>
        );
      },
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      sorter: (a, b) => a.price - b.price,
      render: (price) => price != null ? `₹${Number(price).toLocaleString('en-IN')}` : '₹0',
    },
    {
      title: 'Unit',
      dataIndex: 'unit',
      key: 'unit',
      render: (unit) => getUnitLabel(unit),
    },
    {
      title: 'Active',
      dataIndex: 'isActive',
      key: 'isActive',
      filters: [
        { text: 'Active', value: true },
        { text: 'Inactive', value: false },
      ],
      onFilter: (value, record) => record.isActive === value,
      render: (isActive, record) => (
        <Switch checked={isActive} onChange={() => handleToggle(record._id)} size="small" />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
            size="small"
          />
          <Popconfirm
            title="Delete this service?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Services</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
          Add Service
        </Button>
      </div>

      <Input
        placeholder="Search by name, description or category"
        prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        allowClear
        style={{ marginBottom: 16, maxWidth: 400 }}
      />

      <Table
        columns={columns}
        dataSource={filteredServices}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: false, showTotal: (t) => `Total ${t} services` }}
        size="middle"
        bordered
      />

      {/* Add / Edit Modal */}
      <Modal
        title={editingService ? 'Edit Service' : 'Add New Service'}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
          setEditingService(null);
        }}
        onOk={handleSubmit}
        confirmLoading={submitting}
        okText={editingService ? 'Update' : 'Create'}
        width={520}
        destroyOnHidden
      >
        <ModalScrollBody>
        <Form form={form} layout="vertical" size="large">
          <Form.Item
            name="name"
            label="Service Name"
            rules={[{ required: true, message: 'Enter service name' }]}
          >
            <Input placeholder="e.g. Tractor Rental, Harvesting" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} placeholder="Service description..." />
          </Form.Item>

          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Select a category' }]}
          >
            <Select placeholder="Select category" options={CATEGORIES} />
          </Form.Item>

          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="price"
              label="Price (₹)"
              rules={[{ required: true, message: 'Enter price' }]}
              style={{ flex: 1 }}
            >
              <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>

            <Form.Item
              name="unit"
              label="Unit"
              rules={[{ required: true, message: 'Select unit' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Select unit" options={UNITS} />
            </Form.Item>
          </div>

          <div>
            <div style={{ marginBottom: 8, color: 'rgba(0,0,0,0.88)' }}>Service Image</div>
            <Upload
              name="image"
              accept="image/*"
              listType="picture-card"
              maxCount={1}
              beforeUpload={() => false}
              onChange={({ fileList }) => {
                const next = fileList[0] ?? null;
                if (next?.originFileObj && !next.thumbUrl) {
                  next.thumbUrl = URL.createObjectURL(next.originFileObj);
                }
                setImageFile(next);
              }}
              fileList={imageFile ? [imageFile] : []}
              onRemove={() => setImageFile(null)}
            >
              {(!imageFile || !imageFile.originFileObj) && (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>Upload</div>
                </div>
              )}
            </Upload>
            {editingService?.image && !imageFile?.originFileObj && (
              <div style={{ marginTop: 12 }}>
                <div style={{ marginBottom: 6, fontSize: 12, color: '#666' }}>Current image</div>
                <img
                  src={editingService.image.startsWith('http') ? editingService.image : `${API_BASE}${editingService.image.startsWith('/') ? '' : '/'}${editingService.image}`}
                  alt="Service"
                  style={{ maxWidth: 200, maxHeight: 140, objectFit: 'contain', border: '1px solid #f0f0f0', borderRadius: 4 }}
                />
              </div>
            )}
          </div>
        </Form>
        </ModalScrollBody>
      </Modal>
    </div>
  );
};

export default Services;