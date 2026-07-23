import { useEffect, useState, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import _get from 'lodash/get';
import _filter from 'lodash/filter';
import _map from 'lodash/map';
import { Typography, Row, Col, Input, Select, Card, Button, Empty, Skeleton, message } from 'antd';
import { SearchOutlined, SafetyOutlined, DollarOutlined, CustomerServiceOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchServices } from '../store/slices/serviceSlice';
import { API_BASE } from '../services/api';

const { Title } = Typography;

const BREAKPOINT_MOBILE = '768px';
const CARD_RADIUS = '16px';

const CATEGORY_OPTIONS = [
  { value: '', label: 'All categories' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'ac_appliances', label: 'AC & Appliances' },
  { value: 'ro_water', label: 'RO & Water' },
  { value: 'carpentry', label: 'Carpentry' },
  { value: 'painting', label: 'Painting' },
  { value: 'other', label: 'Other' },
];

const CATEGORY_IMAGES = {
  electrical: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
  plumbing: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600',
  ac_appliances: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600',
  ro_water: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
  carpentry: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600',
  painting: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600',
  other: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
};

function getServiceImage(service) {
  const img = _get(service, 'image');
  if (img && typeof img === 'string') {
    if (img.startsWith('http')) return img;
    return `${API_BASE}${img.startsWith('/') ? img : `/${img}`}`;
  }
  const cat = _get(service, 'category');
  return CATEGORY_IMAGES[cat] || CATEGORY_IMAGES.other;
}

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const HeroSection = styled(motion.section)`
  position: relative;
  width: 100%;
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  overflow: hidden;
  box-sizing: border-box;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: url('https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1200') center/cover no-repeat;
    z-index: 0;
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1;
  }

  .hero-content {
    position: relative;
    z-index: 2;
    padding: 64px 24px;
    max-width: 720px;
  }

  .hero-title {
    font-family: var(--font-heading) !important;
    font-size: clamp(1.5rem, 4vw, 2.5rem) !important;
    font-weight: 600 !important;
    color: var(--color-white) !important;
    margin: 0 0 16px !important;
  }
  .hero-sub {
    font-size: 1.1rem !important;
    line-height: 1.5 !important;
    color: rgba(255, 255, 255, 0.92) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    min-height: 260px;
    .hero-content {
      padding: 48px 16px;
    }
  }
`;

const Section = styled(motion.section)`
  padding: 20px 24px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
  }
`;

const FilterCard = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  padding: 24px;
  background: var(--color-white);
  border: 1px solid rgba(0, 0, 0, 0.06);
  margin-bottom: 20px;

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;
  }
  .filter-row .ant-input-affix-wrapper,
  .filter-row .ant-select {
    min-width: 200px;
  }
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
    .filter-row .ant-input-affix-wrapper,
    .filter-row .ant-select {
      width: 100%;
      min-width: 0;
    }
  }
`;

const ServiceCard = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  background: var(--color-white);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.2s;

  .card-image {
    width: 100%;
    aspect-ratio: 16/10;
    object-fit: cover;
    background: var(--color-bg);
  }
  .card-body {
    padding: 20px;
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .card-name {
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--color-text);
    margin-bottom: 8px;
    line-height: 1.3;
  }
  .card-desc {
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--color-text-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-bottom: 12px;
    flex: 1;
  }
  .card-price-wrap {
    margin-bottom: 16px;
  }
  .card-price {
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--color-primary);
  }
  .card-unit {
    font-size: 0.85rem;
    color: var(--color-text-muted);
    margin-left: 4px;
  }
  .card-btn {
    width: 100%;
    height: 42px;
    font-weight: 600;
    border-radius: 10px;
    background: var(--color-primary) !important;
    border-color: var(--color-primary) !important;
  }
  .card-btn:hover {
    background: var(--color-primary-light) !important;
    border-color: var(--color-primary-light) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .card-body {
      padding: 18px;
    }
  }
`;

const TrustSection = styled(motion.section)`
  width: 100%;
  padding: 20px 24px;
  background: rgba(102, 158, 113, 0.1);
  margin: 0;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
  }
`;

const TrustInner = styled.div`
  margin: 0 auto;
`;

const TrustTitle = styled(Title)`
  font-family: var(--font-heading) !important;
  font-size: 1.5rem !important;
  color: var(--color-primary) !important;
  text-align: center !important;
  margin-bottom: 20px !important;

  &.ant-typography {
    color: var(--color-primary) !important;
  }
`;

const TrustCard = styled(motion.div)`
  text-align: center;
  padding: 28px 20px;
  border-radius: ${CARD_RADIUS};
  background: var(--color-white);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  height: 100%;

  .trust-icon {
    width: 52px;
    height: 52px;
    margin: 0 auto 16px;
    border-radius: 50%;
    background: rgba(102, 158, 113, 0.12);
    color: var(--color-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
  }
  .trust-label {
    font-size: 1rem;
    font-weight: 600;
    color: var(--color-text);
  }
`;

const TRUST_ITEMS = [
  { icon: <SafetyOutlined />, label: 'Verified Providers' },
  { icon: <DollarOutlined />, label: 'Transparent Pricing' },
  { icon: <CustomerServiceOutlined />, label: 'Dedicated Support' },
];

const ServicesPage = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const { list: services = [], loading, error } = useSelector((state) => state.service);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    dispatch(fetchServices());
  }, [dispatch]);

  useEffect(() => {
    if (error) message.error(error);
  }, [error]);

  const filteredServices = useMemo(() => {
    let list = _filter(services, (s) => _get(s, 'isActive', true) !== false);
    if (category) {
      list = _filter(list, (s) => _get(s, 'category') === category);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = _filter(list, (s) => {
        const name = (_get(s, 'name') || '').toLowerCase();
        const desc = (_get(s, 'description') || '').toLowerCase();
        return name.includes(q) || desc.includes(q);
      });
    }
    return list;
  }, [services, category, search]);

  const handleBook = (serviceId) => {
    history.push(`/book/${serviceId}`);
  };

  return (
    <>
      <HeroSection
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        transition={{ duration: 0.6 }}
      >
        <div className="hero-content">
          <motion.h1
            className="hero-title"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Our Services
          </motion.h1>
          <motion.p
            className="hero-sub"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Reliable, affordable and trusted solutions for modern farmers.
          </motion.p>
        </div>
      </HeroSection>

      <Section
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        transition={{ duration: 0.4 }}
      >
        <FilterCard
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="filter-row">
            <Input
              placeholder="Search services..."
              prefix={<SearchOutlined style={{ color: 'var(--color-text-muted)' }} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
              size="large"
              style={{ maxWidth: 320 }}
            />
            <Select
              placeholder="Category"
              options={CATEGORY_OPTIONS}
              value={category || undefined}
              onChange={(v) => setCategory(v || '')}
              size="large"
              style={{ minWidth: 200 }}
              allowClear
            />
          </div>
        </FilterCard>

        {loading ? (
          <Row gutter={[24, 24]}>
            {[1, 2, 3].map((i) => (
              <Col xs={24} sm={12} lg={8} key={i}>
                <Card
                  style={{ borderRadius: CARD_RADIUS, overflow: 'hidden' }}
                  bodyStyle={{ padding: 0 }}
                >
                  <Skeleton.Image
                    style={{ width: '100%', height: 180, borderRadius: 0 }}
                    active
                  />
                  <div style={{ padding: 20 }}>
                    <Skeleton active paragraph={{ rows: 3 }} />
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        ) : filteredServices.length === 0 ? (
          <Empty
            description="No services available yet"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            style={{ padding: '64px 24px' }}
          />
        ) : (
          <Row gutter={[24, 24]}>
            {_map(filteredServices, (service) => (
              <Col xs={24} sm={12} lg={8} key={_get(service, '_id')}>
                <ServiceCard
                  layout
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  transition={{ duration: 0.35 }}
                  whileHover={{ y: -6, scale: 1.02, boxShadow: '0 12px 28px rgba(46, 78, 66, 0.12)' }}
                >
                  <img
                    className="card-image"
                    src={getServiceImage(service)}
                    alt=""
                  />
                  <div className="card-body">
                    <div className="card-name">{_get(service, 'name', '')}</div>
                    <div className="card-desc">
                      {_get(service, 'description') || 'Book this service from verified providers. Transparent pricing and easy scheduling.'}
                    </div>
                    <Button
                      type="primary"
                      className="card-btn"
                      onClick={() => handleBook(_get(service, '_id'))}
                    >
                      Book Now
                    </Button>
                  </div>
                </ServiceCard>
              </Col>
            ))}
          </Row>
        )}
      </Section>

      <TrustSection
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-50px' }}
        variants={fadeIn}
        transition={{ duration: 0.5 }}
      >
        <TrustInner>
          <TrustTitle level={2}>Why Choose QuickServe?</TrustTitle>
          <Row gutter={[24, 24]}>
            {TRUST_ITEMS.map((item, i) => (
              <Col xs={24} md={8} key={i}>
                <TrustCard
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                >
                  <div className="trust-icon">{item.icon}</div>
                  <div className="trust-label">{item.label}</div>
                </TrustCard>
              </Col>
            ))}
          </Row>
        </TrustInner>
      </TrustSection>
    </>
  );
};

export default ServicesPage;