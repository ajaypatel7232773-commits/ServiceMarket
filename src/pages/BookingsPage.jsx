import { useEffect, useState, useCallback, useMemo } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Typography, Card, Button, Modal, Select, Input, Tag, Space, Descriptions, message, Empty, Spin, Skeleton, Pagination, Divider, } from 'antd';
import { EyeOutlined, DollarOutlined, SearchOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import _get from 'lodash/get';
import _map from 'lodash/map';
import _filter from 'lodash/filter';
import _trim from 'lodash/trim';
import { fetchBookings, createOrderForBooking, verifyPaymentForBooking, cancelBooking } from '../store/slices/bookingsSlice';
import { loadRazorpayScript } from '../utils/razorpay';
import styled from 'styled-components';

const { Title, Text } = Typography;
const PAGE_SIZE = 6;
const CARD_RADIUS = '16px';

const bookingStatusConfig = {
  pending: { color: 'orange', text: 'Pending' },
  accepted: { color: 'blue', text: 'Accepted' },
  in_progress: { color: 'purple', text: 'In Progress' },
  completed: { color: 'green', text: 'Completed' },
  cancelled: { color: 'red', text: 'Cancelled' },
  confirmed: { color: 'blue', text: 'Confirmed' },
};

const paymentStatusConfig = {
  unpaid: { color: 'orange', text: 'Unpaid' },
  paid: { color: 'green', text: 'Paid' },
  failed: { color: 'red', text: 'Failed' },
  pending: { color: 'orange', text: 'Pending' },
  refunded: { color: 'red', text: 'Refunded' },
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    : '—';

const formatDateTime = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    : '—';

const formatAmount = (amt) =>
  amt != null ? `₹${Number(amt).toLocaleString('en-IN')}` : '₹0';

const formatProvider = (provider) => {
  if (!provider) return '—';
  if (typeof provider === 'object' && (_get(provider, 'name') || _get(provider, 'mobile'))) {
    const name = _get(provider, 'name', '');
    const mobile = _get(provider, 'mobile') ? ` (${provider.mobile})` : '';
    return name + mobile || '—';
  }
  if (typeof provider === 'string') return `ID: ${provider.slice(-8)}`;
  return '—';
};

/** Support both new schema (bookingDate + bookingTime) and legacy (scheduledDate) */
const getBookingDateTime = (b) => {
  const date = _get(b, 'bookingDate') || _get(b, 'scheduledDate');
  const time = _get(b, 'bookingTime');
  if (date && time) return `${formatDate(date)} · ${time}`;
  if (date) return formatDateTime(date);
  return '—';
};

const getBookingAmount = (b) => _get(b, 'totalAmount') ?? _get(b, 'amount') ?? 0;

const PageWrap = styled.div`
  padding: 20px 24px 20px;
  max-width: 1200px;
  margin: 0 auto;
  @media (max-width: 768px) {
    padding: 20px 16px 20px;
  }
`;

const FilterCard = styled(Card)`
  border-radius: ${CARD_RADIUS} !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  margin-bottom: 32px;
  .ant-card-body { padding: 20px; }
`;

const BookingCard = styled(motion.div)`
  border-radius: ${CARD_RADIUS} !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  margin-bottom: 20px;
  border: 1px solid rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.2s;
  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }
  .ant-card-body { padding: 24px; }
  @media (max-width: 768px) {
    .ant-card-body { padding: 20px; }
  }
`;

const BtnPrimary = styled(Button)`
  background: var(--color-primary) !important;
  border-color: var(--color-primary) !important;
  color: #fff !important;
  &:hover {
    background: var(--color-primary) !important;
    border-color: var(--color-primary) !important;
    color: #fff !important;
  }
`;

const BookingsPage = () => {
  const history = useHistory();
  const location = useLocation();
  const dispatch = useDispatch();
  const { list: bookings = [], loading, error, payLoadingId, payError } = useSelector((state) => state.bookings);

  const [statusFilter, setStatusFilter] = useState(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailBooking, setDetailBooking] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchList = useCallback(() => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    dispatch(fetchBookings(params));
  }, [dispatch, statusFilter]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    if (error) message.error(error);
  }, [error]);

  useEffect(() => {
    if (payError) message.error(payError);
  }, [payError]);

  const bookingIdParam = useMemo(
    () => new URLSearchParams(location.search).get('booking'),
    [location.search]
  );

  const autoDetailBooking = useMemo(() => {
    if (!bookingIdParam || loading) return null;
    return (bookings || []).find((b) => _get(b, '_id') === bookingIdParam) || null;
  }, [bookingIdParam, loading, bookings]);

  const shownBooking = detailBooking || autoDetailBooking;
  const modalVisible = detailOpen || !!autoDetailBooking;

  const filteredBookings = useMemo(() => {
    let list = bookings || [];
    if (statusFilter) {
      list = _filter(list, (b) => (_get(b, 'status', '')).toLowerCase() === String(statusFilter).toLowerCase());
    }
    if (_trim(searchQuery)) {
      const q = _trim(searchQuery).toLowerCase();
      list = _filter(list, (b) => {
        const name = (_get(b, 'service.name') || _get(b, 'service')?.name || '').toLowerCase();
        return name.includes(q);
      });
    }
    return list;
  }, [bookings, statusFilter, searchQuery]);

  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return (filteredBookings || []).slice(start, start + PAGE_SIZE);
  }, [filteredBookings, currentPage]);

  const totalPages = Math.ceil((filteredBookings?.length || 0) / PAGE_SIZE) || 1;

  const openDetail = (record) => {
    setDetailBooking(record);
    setDetailOpen(true);
  };

  const handlePay = async (booking) => {
    const bookingId = booking._id;
    try {
      await loadRazorpayScript();
    } catch {
      message.error('Payment gateway could not be loaded');
      return;
    }
    let orderData;
    try {
      const result = await dispatch(createOrderForBooking(bookingId)).unwrap();
      orderData = result;
    } catch {
      return;
    }
    const { order_id, amount, currency = 'INR', key_id } = orderData;
    const razorpayKey = key_id || import.meta.env.VITE_RAZORPAY_KEY;
    if (!order_id || !amount || !razorpayKey) {
      message.error('Invalid order response or missing payment config');
      return;
    }
    const options = {
      key: razorpayKey,
      amount: Number(amount),
      currency,
      order_id,
      name: 'QuickServe',
      description: booking.service?.name ? `Booking: ${booking.service.name}` : 'Service Booking',
      handler: async (response) => {
        try {
          await dispatch(
            verifyPaymentForBooking({
              bookingId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })
          ).unwrap();
          message.success('Payment successful');
          setDetailBooking((prev) => (_get(prev, '_id') === bookingId ? { ...prev, paymentStatus: 'paid' } : prev));
          fetchList();
        } catch {
          message.error('Payment verification failed');
        }
      },
    };
    try {
      const Razorpay = window.Razorpay;
      const rzp = new Razorpay(options);
      rzp.on('payment.failed', () => message.error('Payment failed'));
      rzp.open();
    } catch (err) {
      message.error(_get(err, 'message', 'Could not open payment window'));
    }
  };

  const handleCancelClick = (booking) => {
    if (!booking?._id) return;
    Modal.confirm({
      title: 'Are you sure you want to cancel this booking?',
      okText: 'Yes, Cancel',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          await dispatch(cancelBooking(booking._id)).unwrap();
          message.success('Booking cancelled successfully');
          if (detailOpen && _get(detailBooking, '_id') === booking._id) {
            setDetailBooking((prev) => (_get(prev, '_id') === booking._id ? { ...prev, status: 'cancelled' } : prev));
            setDetailOpen(false);
          }
        } catch (err) {
          const msg = typeof err === 'string' ? err : (_get(err, 'message') || 'Failed to cancel booking');
          message.error(msg);
        }
      },
    });
  };

  const statusOptions = [
    { value: undefined, label: 'All' },
    ..._map(Object.entries(bookingStatusConfig), ([k, v]) => ({ value: k, label: v.text })),
  ];

  return (
    <PageWrap>
      {/* SECTION 1 – Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Title level={3} style={{ marginBottom: 8, color: 'var(--color-text)' }}>
          My Bookings
        </Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
          Track and manage your service bookings.
        </Text>
        <Divider style={{ margin: '0 0 32px 0' }} />
      </motion.div>

      {/* SECTION 2 – Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <FilterCard>
          <Space wrap size="middle" style={{ width: '100%' }}>
            <Select
              placeholder="Booking Status"
              allowClear
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ minWidth: 160 }}
              options={statusOptions}
            />
            <Input
              placeholder="Search by service name"
              prefix={<SearchOutlined style={{ color: 'var(--color-text-muted)' }} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              allowClear
              style={{ minWidth: 220 }}
            />
          </Space>
        </FilterCard>
      </motion.div>

      {/* SECTION 4 – Loading State */}
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={{ borderRadius: CARD_RADIUS }}>
              <Skeleton active paragraph={{ rows: 3 }} />
            </Card>
          ))}
        </div>
      )}

      {/* SECTION 5 – Empty State */}
      {!loading && (!filteredBookings || filteredBookings.length === 0) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card style={{ borderRadius: CARD_RADIUS }}>
            <Empty
              description="You have not booked any services yet."
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              <BtnPrimary type="primary" size="large" onClick={() => history.push('/services')}>
                Explore Services
              </BtnPrimary>
            </Empty>
          </Card>
        </motion.div>
      )}

      {/* SECTION 3 – Booking List (Card Layout) */}
      {!loading && filteredBookings?.length > 0 && (
        <>
          <div style={{ marginBottom: 24 }}>
            {_map(paginatedBookings, (booking, index) => {
              const serviceName = _get(booking, 'service.name') || _get(booking, 'service')?.name || 'Service';
              const status = booking.status || 'pending';
              const paymentStatus = booking.paymentStatus || 'unpaid';
              const statusCfg = bookingStatusConfig[status] || { color: 'default', text: status };
              const payCfg = paymentStatusConfig[paymentStatus] || { color: 'default', text: paymentStatus };
              const amount = getBookingAmount(booking);
              const canCancel = status === 'pending' || status === 'accepted';

              return (
                <BookingCard
                  key={booking._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -2 }}
                >
                  <Card size="small" bordered={false}>
                    {/* Top row */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                      <Title level={5} style={{ margin: 0 }}>
                        {serviceName}
                      </Title>
                      <Tag color={statusCfg.color}>{statusCfg.text}</Tag>
                    </div>
                    {/* Middle */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                      <Text type="secondary">
                        Provider: {formatProvider(booking.provider)}
                      </Text>
                      <Text type="secondary">
                        Date & time: {getBookingDateTime(booking)}
                      </Text>
                      {booking.district && (
                        <Text type="secondary">District: {booking.district}</Text>
                      )}
                      <Text type="secondary">
                        Quantity: {booking.quantity != null ? booking.quantity : '—'}
                      </Text>
                      <Text strong style={{ color: 'var(--color-primary)', fontSize: '1.1rem' }}>
                        {formatAmount(amount)}
                      </Text>
                    </div>
                    {/* Bottom */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                      <Tag color={payCfg.color}>{payCfg.text}</Tag>
                      <Space size="small">
                        <Button type="primary" ghost size="small" icon={<EyeOutlined />} onClick={() => openDetail(booking)}>
                          View Details
                        </Button>
                        {canCancel && (
                          <Button type="primary" danger size="small" onClick={() => handleCancelClick(booking)}>
                            Cancel Booking
                          </Button>
                        )}
                        {paymentStatus === 'pending' && status !== 'cancelled' && (
                          payLoadingId === booking._id ? (
                            <Spin size="small" />
                          ) : (
                            <Button type="primary" size="small" icon={<DollarOutlined />} onClick={() => handlePay(booking)}>
                              Pay
                            </Button>
                          )
                        )}
                      </Space>
                    </div>
                  </Card>
                </BookingCard>
              );
            })}
          </div>

          {/* SECTION 6 – Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginTop: 24 }}>
              <Text type="secondary">
                Total {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''}
              </Text>
              <Pagination
                current={currentPage}
                total={filteredBookings.length}
                pageSize={PAGE_SIZE}
                onChange={setCurrentPage}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}

      {/* SECTION 7 – View Details Modal */}
      <Modal
        title="Booking Details"
        open={modalVisible}
        onCancel={() => {
          setDetailOpen(false);
          setDetailBooking(null);
          if (bookingIdParam) {
            history.replace('/bookings');
          }
        }}
        footer={null}
        width={600}
        destroyOnClose
        styles={{ body: { paddingTop: 8 } }}
      >
        {shownBooking && (
          <>
            <Descriptions column={1} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Service Name">
                {shownBooking.service?.name || '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Booking ID">
                <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{shownBooking._id}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Full Address">
                {shownBooking.address || '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Notes">
                {shownBooking.notes || '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Quantity">
                {shownBooking.quantity != null ? shownBooking.quantity : '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Price per unit">
                {formatAmount(shownBooking.pricePerUnit ?? shownBooking.service?.price)}
              </Descriptions.Item>
              <Descriptions.Item label="Total Amount">
                <Text strong style={{ color: 'var(--color-primary)' }}>
                  {formatAmount(getBookingAmount(shownBooking))}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Booking Date & Time">
                {getBookingDateTime(shownBooking)}
              </Descriptions.Item>
              <Descriptions.Item label="District">
                {shownBooking.district || '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={bookingStatusConfig[shownBooking.status]?.color}>
                  {bookingStatusConfig[shownBooking.status]?.text || shownBooking.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Payment Status">
                <Tag color={paymentStatusConfig[shownBooking.paymentStatus]?.color}>
                  {paymentStatusConfig[shownBooking.paymentStatus]?.text || shownBooking.paymentStatus}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Provider">
                {formatProvider(shownBooking.provider)}
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {formatDateTime(shownBooking.createdAt)}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {(shownBooking.paymentStatus === 'pending' || shownBooking.paymentStatus === 'unpaid') && shownBooking.status !== 'cancelled' && (
                payLoadingId === shownBooking._id ? (
                  <Spin tip="Preparing payment…" />
                ) : (
                  <BtnPrimary type="primary" icon={<DollarOutlined />} onClick={() => handlePay(shownBooking)}>
                    Pay {formatAmount(getBookingAmount(shownBooking))}
                  </BtnPrimary>
                )
              )}
              {(shownBooking.status === 'pending' || shownBooking.status === 'accepted') && (
                <Button type="primary" danger onClick={() => handleCancelClick(shownBooking)}>
                  Cancel Booking
                </Button>
              )}
            </div>
          </>
        )}
      </Modal>
    </PageWrap>
  );
};

export default BookingsPage;