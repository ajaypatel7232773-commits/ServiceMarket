import { useEffect, useState, useMemo } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { Typography, Card, Input, InputNumber, Select, Button, DatePicker, TimePicker, message, Spin, Alert, Row, Col, Steps, Result, Grid, Descriptions } from 'antd';
import styled from 'styled-components';
import { ArrowLeftOutlined, CalendarOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import _get from 'lodash/get';
import _filter from 'lodash/filter';
import _trim from 'lodash/trim';
import _toNumber from 'lodash/toNumber';
import _size from 'lodash/size';
import { fetchServices } from '../store/slices/serviceSlice';
import { createBooking, clearCreateError } from '../store/slices/bookingsSlice';
import { getProvidersForService, API_BASE } from '../services/api';

const { Text } = Typography;
const { TextArea } = Input;
const { useBreakpoint } = Grid;

const BREAKPOINT_MOBILE = '768px';
const CARD_RADIUS = '16px';

const UNIT_LABELS = {
  per_hour: 'per hour',
  per_day: 'per day',
  per_acre: 'per acre',
  per_visit: 'per visit',
  per_trip: 'per trip',
  per_kg: 'per kg',
  fixed: 'fixed',
};

const CATEGORY_IMAGES = {
  electrical: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
  plumbing: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600',
  ac_appliances: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600',
  ro_water: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
  carpentry: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600',
  painting: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600',
  other: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
};

const DISTRICT_OPTIONS = [
  'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar',
  'Anand', 'Nadiad', 'Morbi', 'Mehsana', 'Palanpur', 'Godhra', 'Bharuch', 'Valsad', 'Other',
].map((d) => ({ value: d, label: d }));

function getServiceImage(service) {
  const img = _get(service, 'image');
  if (img && typeof img === 'string') {
    if (img.startsWith('http')) return img;
    return `${API_BASE}${img.startsWith('/') ? img : `/${img}`}`;
  }
  const cat = _get(service, 'category');
  return CATEGORY_IMAGES[cat] || CATEGORY_IMAGES.other;
}

const computeAmount = (service, farmArea = 0, quantity = 1) => {
  if (_get(service, 'price') == null) return 0;
  const price = Number(service.price);
  switch (service?.unit) {
    case 'per_acre':
      return Math.round(price * (farmArea || 0)) || price;
    case 'per_hour':
    case 'per_day':
    case 'per_kg':
      return Math.round(price * (quantity || 1));
    case 'per_visit':
    case 'per_trip':
    case 'fixed':
    default:
      return price;
  }
};

const PageWrap = styled.div`
  padding: 20px 24px 20px;
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px 20px;
  }
`;

const SummaryCard = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  margin-bottom: 32px;
  border: 1px solid rgba(0, 0, 0, 0.06);
  background: var(--color-white);
  .summary-img {
    width: 100%;
    height: 180px;
    object-fit: cover;
    background: var(--color-bg);
  }
  .summary-body {
    padding: 24px;
  }
  .summary-name {
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--color-text);
    margin-bottom: 8px;
  }
  .summary-desc {
    font-size: 0.95rem;
    color: var(--color-text-muted);
    line-height: 1.5;
    margin-bottom: 12px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .summary-price {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--color-primary);
  }
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .summary-body { padding: 20px; }
  }
`;

const FormCard = styled(Card)`
  border-radius: ${CARD_RADIUS} !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(0, 0, 0, 0.06);
  .ant-card-body { padding: 28px; }
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .ant-card-body { padding: 20px; }
  }
`;

const SidebarCard = styled(Card)`
  border-radius: ${CARD_RADIUS} !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 88px;
  .ant-card-body { padding: 24px; }
  .summary-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
    font-size: 0.95rem;
  }
  .summary-row:last-child {
    margin-bottom: 0;
    padding-top: 12px;
    border-top: 1px solid rgba(0,0,0,0.08);
    font-weight: 700;
    font-size: 1.1rem;
    color: var(--color-primary);
  }
`;

const BtnPrimary = styled(Button)`
  background:var(--color-primary) !important;
  border-color:var(--color-primary) !important;
  color: #fff !important;
  font-weight: 600 !important;
  &:hover {
    background:var(--color-primary) !important;
    border-color:var(--color-primary) !important;
    color: #fff !important;
  }
`;

const BookPage = () => {
  const { serviceId } = useParams();
  const history = useHistory();
  const dispatch = useDispatch();
  const screens = useBreakpoint();
  const isDesktop = screens.md ?? true;

  const [currentStep, setCurrentStep] = useState(0);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [farmArea, setFarmArea] = useState(0);
  const [notes, setNotes] = useState('');
  const [providerId, setProviderId] = useState(undefined);
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState(undefined);
  const [scheduledDate, setScheduledDate] = useState(null);
  const [scheduledTime, setScheduledTime] = useState(null);

  const { list: services, loading: servicesLoading } = useSelector((state) => state.service);
  const { createLoading } = useSelector((state) => state.bookings);
  const { token } = useSelector((state) => state.auth);

  const [providers, setProviders] = useState([]);
  const [providersLoading, setProvidersLoading] = useState(false);

  const service = useMemo(
    () => _filter(services, (s) => s._id === serviceId)[0],
    [services, serviceId]
  );

  useEffect(() => {
    dispatch(fetchServices());
  }, [dispatch]);

  useEffect(() => {
    dispatch(clearCreateError());
    return () => dispatch(clearCreateError());
  }, [dispatch, serviceId]);

  useEffect(() => {
    if (!serviceId) return;
    const tid = setTimeout(() => setProvidersLoading(true), 0);
    getProvidersForService(serviceId).then((list) => setProviders(Array.isArray(list) ? list : [])).catch(() => setProviders([])).finally(() => setProvidersLoading(false));
    return () => clearTimeout(tid);
  }, [serviceId]);

  useEffect(() => {
    if (!token) {
      history.replace('/login', { from: `/book/${serviceId}` });
    }
  }, [token, history, serviceId]);

  const amount = useMemo(
    () => (service ? computeAmount(service, farmArea, quantity) : 0),
    [service, farmArea, quantity]
  );

  const handleNext = () => {
    if (currentStep === 0) {
      if (isPerAcre && (farmArea == null || farmArea < 0)) {
        message.error('Please enter farm area');
        return;
      }
      if (!isPerAcre && (quantity == null || quantity < 1)) {
        message.error('Please enter quantity');
        return;
      }
    }
    if (currentStep === 1) {
      if (!providerId) {
        message.error('Please select a provider');
        return;
      }
      if (!_trim(address)) {
        message.error('Please enter address');
        return;
      }
      if (!district) {
        message.error('Please select district');
        return;
      }
      if (!scheduledDate) {
        message.error('Please select date');
        return;
      }
      if (!scheduledTime) {
        message.error('Please select time');
        return;
      }
    }
    setCurrentStep((s) => s + 1);
  };

  const handleBack = () => setCurrentStep((s) => Math.max(0, s - 1));

  const handleSubmit = async () => {
    if (!serviceId || !service) {
      message.error('Service not found');
      return;
    }
    const d = scheduledDate != null ? dayjs(scheduledDate) : null;
    const t = scheduledTime != null ? dayjs(scheduledTime) : null;
    if (!d || !d.isValid() || !t || !t.isValid()) {
      message.error('Please select a valid date and time');
      return;
    }
    const quantityValue = isPerAcre ? (_toNumber(farmArea) || 0) : (_toNumber(quantity) || 1);
    if (quantityValue <= 0) {
      message.error('Please enter a valid quantity / farm area (greater than 0)');
      return;
    }
    const addressStr = _trim(address) || '';
    const districtStr = _trim(district) || (district ?? '');
    if (!addressStr) {
      message.error('Please enter address');
      return;
    }
    if (!districtStr) {
      message.error('Please select district');
      return;
    }

    const bookingDateStr = d.format('YYYY-MM-DD');
    const bookingTimeStr = t.format('HH:mm');

    const payload = {
      serviceId,
      quantity: quantityValue,
      address: addressStr,
      district: districtStr,
      bookingDate: bookingDateStr,
      bookingTime: bookingTimeStr,
      notes: _trim(notes) || '',
    };
    if (providerId) payload.providerId = providerId;

    console.log('Booking payload (before API call):', payload);
    try {
      await dispatch(createBooking(payload)).unwrap();
      setBookingSuccess(true);
    } catch (err) {
      const msg = typeof err === 'string' ? err : (err?.message || err?.response?.data?.message || 'Failed to create booking');
      message.error(msg);
      dispatch(clearCreateError());
    }
  };

  if (!token) return null;

  if (servicesLoading || !_size(services)) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
        <Spin size="large" tip="Loading…" />
      </div>
    );
  }

  if (!service) {
    return (
      <PageWrap>
        <Alert
          type="warning"
          message="Service not found"
          description="This service may have been removed or the link is invalid."
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Button icon={<ArrowLeftOutlined />} onClick={() => history.push('/services')}>
          Back to Services
        </Button>
      </PageWrap>
    );
  }

  const isPerAcre = service.unit === 'per_acre';
  const isQuantityBased = ['per_hour', 'per_day', 'per_kg'].includes(service.unit);
  const unitLabel = UNIT_LABELS[service.unit] || service.unit || '';

  if (bookingSuccess) {
    return (
      <PageWrap>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <Result
            status="success"
            title="Booking Confirmed Successfully!"
            subTitle="Your booking has been created. You can view and pay from My Bookings."
            extra={[
              <BtnPrimary type="primary" key="bookings" size="large" onClick={() => history.push('/bookings')}>
                Go to My Bookings
              </BtnPrimary>,
              <Button key="home" onClick={() => history.push('/')}>Back to Home</Button>,
            ]}
          />
        </motion.div>
      </PageWrap>
    );
  }

  const stepItems = [
    { title: 'Service Details' },
    { title: 'Address & Schedule' },
    { title: 'Review & Confirm' },
  ];

  return (
    <PageWrap>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => history.push('/services')}
        style={{ marginBottom: 24 }}
      >
        Back to Services
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <SummaryCard>
          <img
            className="summary-img"
            src={getServiceImage(service)}
            alt=""
          />
          <div className="summary-body">
            <div className="summary-name">{service.name}</div>
            <div className="summary-desc">
              {service.description || 'Book this service from verified providers. Transparent pricing.'}
            </div>
            <div className="summary-price">
              ₹{(service.price != null && Number(service.price).toLocaleString('en-IN')) || '0'} {unitLabel}
            </div>
          </div>
        </SummaryCard>
      </motion.div>

      <Row gutter={[32, 24]} align="flex-start">
        <Col xs={24} lg={14}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            <FormCard>
              <Steps
                current={currentStep}
                items={stepItems}
                size="small"
                style={{ marginBottom: 32 }}
                responsive={false}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {currentStep === 0 && (
                  <>
                    {isQuantityBased && (
                      <div>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                          {service.unit === 'per_hour' ? 'Hours' : service.unit === 'per_day' ? 'Days' : 'Quantity (kg)'} *
                        </label>
                        <InputNumber
                          min={1}
                          step={1}
                          style={{ width: '100%' }}
                          size="large"
                          value={quantity}
                          onChange={(val) => setQuantity(val ?? 1)}
                        />
                      </div>
                    )}
                    {isPerAcre && (
                      <div>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Farm area (acres) *</label>
                        <InputNumber
                          min={0}
                          step={0.5}
                          style={{ width: '100%' }}
                          size="large"
                          placeholder="e.g. 2.5"
                          value={farmArea}
                          onChange={(val) => setFarmArea(val ?? 0)}
                        />
                      </div>
                    )}
                    {!isQuantityBased && !isPerAcre && (
                      <div>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Quantity</label>
                        <InputNumber min={1} style={{ width: '100%' }} size="large" value={quantity} onChange={(val) => setQuantity(val ?? 1)} />
                      </div>
                    )}
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Additional notes</label>
                      <TextArea
                        rows={3}
                        placeholder="Any special instructions"
                        size="large"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text type="secondary">Estimated amount: </Text>
                      <Text strong style={{ fontSize: 18, color: 'var(--color-primary)' }}>
                        ₹{Number(amount).toLocaleString('en-IN')}
                      </Text>
                    </div>
                    <Button type="primary" onClick={handleNext} size="large">
                      Next
                    </Button>
                  </>
                )}

                {currentStep === 1 && (
                  <>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Provider *</label>
                      <Select
                        placeholder={providersLoading ? 'Loading providers…' : 'Select provider'}
                        loading={providersLoading}
                        allowClear
                        size="large"
                        style={{ width: '100%' }}
                        optionFilterProp="label"
                        notFoundContent={!providersLoading ? 'No providers available. Please contact support.' : null}
                        value={providerId}
                        onChange={setProviderId}
                        options={_filter(providers || [], (p) => p && p._id).map((p) => {
                          const name = _get(p, 'name', '');
                          const mobile = _get(p, 'mobile', '');
                          const label = _trim(`${name}${mobile ? ` (${mobile})` : ''}`) || `Provider ${String(_get(p, '_id', '')).slice(-6)}`;
                          return { value: _get(p, '_id'), label };
                        })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Full Address *</label>
                      <TextArea
                        rows={3}
                        placeholder="Full address for the service"
                        size="large"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>District *</label>
                      <Select
                        placeholder="Select district"
                        size="large"
                        style={{ width: '100%' }}
                        options={DISTRICT_OPTIONS}
                        allowClear
                        showSearch
                        optionFilterProp="label"
                        value={district}
                        onChange={setDistrict}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Date *</label>
                      <DatePicker
                        style={{ width: '100%' }}
                        size="large"
                        suffixIcon={<CalendarOutlined />}
                        value={scheduledDate}
                        onChange={setScheduledDate}
                        disabledDate={(current) => current && current < dayjs().startOf('day')}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Time *</label>
                      <TimePicker
                        format="HH:mm"
                        style={{ width: '100%' }}
                        size="large"
                        value={scheduledTime}
                        onChange={setScheduledTime}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 12 }}>
                      <Button onClick={handleBack}>Back</Button>
                      <Button type="primary" onClick={handleNext} size="large">
                        Next
                      </Button>
                    </div>
                  </>
                )}

                {currentStep === 2 && (
                  <>
                    <Card size="small" style={{ marginBottom: 24, borderRadius: 12 }}>
                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="Service">{service.name}</Descriptions.Item>
                        <Descriptions.Item label="Quantity / Area">
                          {isPerAcre ? `${farmArea ?? 0} acres` : (quantity ?? 1)}
                        </Descriptions.Item>
                        <Descriptions.Item label="Date & Time">
                          {scheduledDate && scheduledTime
                            ? `${dayjs(scheduledDate).format('DD MMM YYYY')}, ${dayjs(scheduledTime).format('h:mm A')}`
                            : '—'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Address">{address || '—'}</Descriptions.Item>
                        <Descriptions.Item label="Estimated amount">
                          <Text strong style={{ color: 'var(--color-primary)' }}>₹{Number(amount).toLocaleString('en-IN')}</Text>
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                    <div style={{ display: 'flex', gap: 12 }}>
                      <Button onClick={handleBack}>Back</Button>
                      <BtnPrimary type="primary" size="large" loading={createLoading} onClick={handleSubmit}>
                        Confirm Booking
                      </BtnPrimary>
                    </div>
                  </>
                )}
              </div>
            </FormCard>
          </motion.div>
        </Col>

        <Col xs={24} lg={10} order={isDesktop ? 0 : 1}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.1 }}
          >
            <SidebarCard title="Price Summary">
              <div className="summary-row">
                <span>Unit price</span>
                <span>₹{(service.price != null && Number(service.price).toLocaleString('en-IN')) || '0'} {unitLabel}</span>
              </div>
              <div className="summary-row">
                <span>{isPerAcre ? 'Acres' : 'Quantity'}</span>
                <span>{isPerAcre ? (farmArea || 0) : (quantity || 1)}</span>
              </div>
              <div className="summary-row">
                <span>Estimated total</span>
                <span>₹{Number(amount).toLocaleString('en-IN')}</span>
              </div>
            </SidebarCard>
          </motion.div>
        </Col>
      </Row>
    </PageWrap>
  );
};

export default BookPage;