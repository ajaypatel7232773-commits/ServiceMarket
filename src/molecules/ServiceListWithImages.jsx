import styled from 'styled-components';
import _get from 'lodash/get';
import _map from 'lodash/map';
import _filter from 'lodash/filter';
import { Row, Col, Button, Spin, Empty, Typography } from 'antd';
import { API_BASE } from '../services/api';

const { Text } = Typography;
const BREAKPOINT_MOBILE = '768px';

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

function formatPrice(service) {
  if (service?.price == null) return '—';
  const price = Number(service.price).toLocaleString('en-IN');
  const unit = UNIT_LABELS[service.unit] || service.unit;
  return `₹${price} ${unit}`;
}

function getServiceImage(service) {
  const img = _get(service, 'image');
  if (img && typeof img === 'string') {
    if (img.startsWith('http')) return img;
    return `${API_BASE}${img.startsWith('/') ? img : `/${img}`}`;
  }
  const cat = _get(service, 'category');
  return CATEGORY_IMAGES[cat] || CATEGORY_IMAGES.other;
}

const ListSection = styled.section`
  background: var(--color-bg);
  padding: 0 24px 32px;
  margin: 0 auto;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 0 16px 24px;
  }
`;

const ServiceRow = styled(Row)`
  padding: 40px 0;
  border-bottom: 1px solid rgba(46, 78, 66, 0.08);
  align-items: center;

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 28px 0;
  }
`;

const ServiceLabel = styled(Text)`
  font-size: 0.8rem !important;
  color: var(--color-text-muted) !important;
  margin-bottom: 8px !important;
  display: block;
`;

const ServiceTitle = styled(Text)`
  font-size: 1.35rem !important;
  font-weight: 700 !important;
  color: var(--color-text) !important;
  display: block;
  margin-bottom: 12px !important;
  line-height: 1.3 !important;

  &.ant-typography {
    color: var(--color-text) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 1.2rem !important;
  }
`;

const ServiceDesc = styled(Text)`
  font-size: 0.95rem !important;
  line-height: 1.6 !important;
  color: var(--color-text-muted) !important;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 16px !important;
  max-width: 520px;

  &.ant-typography {
    color: var(--color-text-muted) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 0.9rem !important;
  }
`;

const ServicePrice = styled(Text)`
  font-size: 1.05rem !important;
  font-weight: 700 !important;
  color: var(--color-primary) !important;
  display: block;
  margin-bottom: 16px !important;

  &.ant-typography {
    color: var(--color-primary) !important;
  }
`;

const BookBtn = styled(Button)`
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

const ImageWrap = styled.div`
  border-radius: var(--radius);
  overflow: hidden;
  background: rgba(46, 78, 66, 0.06);
  aspect-ratio: 4/3;
  max-height: 280px;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    max-height: 220px;
    margin-top: 16px;
  }
`;

function ServiceListWithImages({ services = [], loading, onBook }) {
  const list = _filter(services, (s) => _get(s, 'isActive', true) !== false);

  if (loading) {
    return (
      <Row justify="center" style={{ padding: '64px 24px' }}>
        <Col>
          <Spin size="large" tip="Loading services…" />
        </Col>
      </Row>
    );
  }

  if (list.length === 0) {
    return (
      <Empty
        description="No services available at the moment."
        style={{ padding: '64px 24px' }}
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    );
  }

  return (
    <ListSection>
      {_map(list, (service, index) => (
        <ServiceRow key={_get(service, '_id')} gutter={{ xs: 0, md: 32 }}>
          <Col xs={24} md={14}>
            <ServiceLabel>{`[${String(index + 1).padStart(2, '0')}]`}</ServiceLabel>
            <ServiceTitle>{_get(service, 'name', '')}</ServiceTitle>
            <ServiceDesc>
              {_get(service, 'description') ||
                'Book this service from verified professionals. Transparent pricing and easy scheduling.'}
            </ServiceDesc>
            <ServicePrice>{formatPrice(service)}</ServicePrice>
            <BookBtn type="primary" onClick={() => onBook(_get(service, '_id'))}>
              Book Now
            </BookBtn>
          </Col>
          <Col xs={24} md={10}>
            <ImageWrap>
              <img src={getServiceImage(service)} alt={_get(service, 'name', 'Service')} />
            </ImageWrap>
          </Col>
        </ServiceRow>
      ))}
    </ListSection>
  );
}

export default ServiceListWithImages;