import styled from 'styled-components';
import _get from 'lodash/get';
import _map from 'lodash/map';
import _filter from 'lodash/filter';
import { Row, Col, Button, Flex, Spin, Empty, Typography } from 'antd';
import { ShoppingOutlined } from '@ant-design/icons';

const { Text } = Typography;
const BREAKPOINT_MOBILE = '768px';

const CardsGrid = styled(Row)`
  margin-top: 8px;
  row-gap: 24px;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    row-gap: 16px;
  }
`;

const ServiceCard = styled(Button)`
  height: auto !important;
  min-height: 200px !important;
  background: #2e4e42 !important;
  border: none !important;
  border-radius: 8px !important;
  padding: 24px 20px 28px !important;
  box-shadow: 0 4px 12px rgba(46, 78, 66, 0.15);
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: flex-end !important;
  transition: transform 0.2s, box-shadow 0.2s;
  text-align: center;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(46, 78, 66, 0.25) !important;
    background: #3d6b5a !important;
  }
  .anticon {
    color: #fff;
  }
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    min-height: 160px !important;
    padding: 20px 16px 24px !important;
  }
`;

const CardIcon = styled(Flex)`
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  font-size: 32px;
  flex-shrink: 0;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    width: 56px;
    height: 56px;
    margin-bottom: 12px;
    font-size: 24px;
  }
`;

const CardTitle = styled(Text)`
  font-size: 1.2rem !important;
  font-weight: 600;
  margin-bottom: 6px;
  color: #fff !important;
  display: block;
  word-break: break-word;
  line-height: 1.3;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 1.05rem !important;
  }
`;

const CardMeta = styled(Text)`
  font-size: 0.9rem !important;
  opacity: 0.95;
  color: rgba(255, 255, 255, 0.95) !important;
  display: block;
  word-break: break-word;
  line-height: 1.4;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 0.85rem !important;
  }
`;

const CardPrice = styled(Text)`
  margin-top: 10px;
  font-weight: 700 !important;
  font-size: 1rem !important;
  color: #9dd194 !important;
  display: block;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    margin-top: 8px;
    font-size: 0.95rem !important;
  }
`;

const CATEGORY_LABELS = {
  electrical: 'Electrical',
  plumbing: 'Plumbing',
  ac_appliances: 'AC & Appliances',
  ro_water: 'RO & Water',
  carpentry: 'Carpentry',
  painting: 'Painting',
  other: 'Other',
};

const UNIT_LABELS = {
  per_hour: 'per hour',
  per_day: 'per day',
  per_acre: 'per acre',
  per_visit: 'per visit',
  per_trip: 'per trip',
  per_kg: 'per kg',
  fixed: 'fixed',
};

function formatPrice(service) {
  if (_get(service, 'price') == null) return '—';
  const price = Number(service.price).toLocaleString('en-IN');
  const unit = UNIT_LABELS[service.unit] || service.unit;
  return `₹${price} ${unit}`;
}

function ServiceCardGrid({ services = [], loading, onBook }) {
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
    <CardsGrid gutter={{ xs: 16, sm: 20, md: 24, lg: 24 }}>
      {_map(list, (service) => (
        <Col xs={24} sm={12} md={8} lg={6} xl={6} key={_get(service, '_id')}>
          <ServiceCard block onClick={() => onBook(_get(service, '_id'))}>
            <CardIcon align="center" justify="center">
              <ShoppingOutlined style={{ fontSize: 32 }} />
            </CardIcon>
            <CardTitle>{_get(service, 'name', '')}</CardTitle>
            <CardMeta>
              {CATEGORY_LABELS[_get(service, 'category')] || (_get(service, 'category') || '').replace(/_/g, ' ')}
            </CardMeta>
            <CardPrice>{formatPrice(service)}</CardPrice>
          </ServiceCard>
        </Col>
      ))}
    </CardsGrid>
  );
}

export default ServiceCardGrid;