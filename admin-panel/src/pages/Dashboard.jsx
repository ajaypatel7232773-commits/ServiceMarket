import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Row, Col, Card, Table, Tag, Typography, Spin, Divider, Progress, Space, message } from 'antd';
import {
  TeamOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WifiOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  DollarOutlined,
  UserOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import _get from 'lodash/get';
import _map from 'lodash/map';
import { getDashboardStats } from '../services/api';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const BREAKPOINT_MOBILE = '768px';

const PageWrap = styled.div`
  padding: 0;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 0 0 24px;
  }
`;

const WelcomeCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 24px 32px;
  margin-bottom: 24px;
  color: #fff;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 24px;
    margin-bottom: 20px;
  }
`;

const WelcomeTitle = styled(Title)`
  color: #fff !important;
  margin: 0 !important;
`;

const WelcomeSub = styled(Text)`
  color: rgba(255, 255, 255, 0.85) !important;
  font-size: 14px !important;
`;

const StatCard = styled(Card)`
  border-left: 4px solid ${(p) => p.$color};
  cursor: ${(p) => (p.$clickable ? 'pointer' : 'default')};

  .ant-card-body {
    padding: 16px 20px;
  }

  &:hover {
    border-left-color: ${(p) => (p.$clickable ? p.$color : 'inherit')};
  }
`;

const StatCardInner = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const StatIconWrap = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: ${(p) => `${p.$color}15`};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  color: ${(p) => p.$color};
  flex-shrink: 0;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #8c8c8c;
`;

const StatValue = styled.div`
  font-size: 22px;
  font-weight: 700;
`;

const SectionRow = styled(Row)`
  margin-top: 24px;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    margin-top: 20px;
  }
`;

const BreakdownCard = styled(Card)`
  height: 100%;

  .ant-card-body {
    padding: 20px;
  }
`;

const BreakdownList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const BreakdownRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const QuickStatsCard = styled(Card)`
  height: 100%;

  .ant-card-body {
    padding: 20px;
  }
`;

const ProgressWrap = styled.div`
  text-align: center;
  margin-bottom: 16px;
`;

const ProgressLabel = styled.div`
  margin-top: 8px;
`;

const DividerWrap = styled(Divider)`
  margin: 12px 0 !important;
`;

const ActiveServicesRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TableSection = styled(Row)`
  margin-top: 24px;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    margin-top: 20px;
  }
`;

const LoadingWrap = styled.div`
  text-align: center;
  padding: 80px 24px;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 48px 16px;
  }
`;

const statusColors = {
  pending: 'orange',
  approved: 'green',
  rejected: 'red',
  confirmed: 'blue',
  in_progress: 'processing',
  completed: 'green',
  cancelled: 'red',
};

const paymentColors = {
  pending: 'orange',
  paid: 'green',
  refunded: 'red',
};

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const formatAmount = (amt) => (amt != null ? `₹${Number(amt).toLocaleString('en-IN')}` : '₹0');

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentProviders, setRecentProviders] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const navigate = useNavigate();
  const { admin } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        if (_get(data, 'success')) {
          setStats(data.stats);
          setRecentProviders(_map(_get(data, 'recentProviders', []), (p) => ({ ...p, key: p._id })));
          setRecentBookings(_map(_get(data, 'recentBookings', []), (b) => ({ ...b, key: b._id })));
        }
      } catch (err) {
        message.error('Failed to load dashboard data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <LoadingWrap>
        <Spin size="large" />
      </LoadingWrap>
    );
  }

  const s = stats || {};

  const providerColumns = [
    { title: 'Name', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: 'Mobile', dataIndex: 'mobile', key: 'mobile' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (v) => <Tag color={statusColors[v]}>{v?.charAt(0).toUpperCase() + v?.slice(1)}</Tag>,
    },
    { title: 'Registered', dataIndex: 'createdAt', key: 'createdAt', render: formatDate },
  ];

  const bookingColumns = [
    { title: 'Customer', dataIndex: 'customer', key: 'customer', ellipsis: true, render: (c) => (c ? c.name : '-') },
    { title: 'Provider', dataIndex: 'provider', key: 'provider', ellipsis: true, render: (p) => (p ? p.name : '-') },
    { title: 'Service', dataIndex: 'service', key: 'service', render: (sv) => (sv ? <Tag color="blue">{sv.name}</Tag> : '-') },
    {
      title: 'Amount',
      dataIndex: 'totalAmount',
      key: 'amount',
      render: (val, record) => formatAmount(record?.totalAmount ?? record?.amount ?? val),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (v) => (
        <Tag color={statusColors[v]}>{v?.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</Tag>
      ),
    },
    {
      title: 'Payment',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      render: (v) => <Tag color={paymentColors[v]}>{v?.charAt(0).toUpperCase() + v?.slice(1)}</Tag>,
    },
  ];

  const bookingTotal = _get(s, 'totalBookings', 0);
  const completionRate = bookingTotal > 0 ? Math.round((s.completedBookings / bookingTotal) * 100) : 0;

  const statCards = [
    { title: 'Total Revenue', value: formatAmount(s.totalRevenue), icon: <DollarOutlined />, color: '#52c41a', onClick: () => navigate('/bookings') },
    { title: 'Total Bookings', value: s.totalBookings ?? 0, icon: <CalendarOutlined />, color: '#1890ff', onClick: () => navigate('/bookings') },
    { title: 'Total Services', value: s.totalServices ?? 0, icon: <AppstoreOutlined />, color: '#722ed1', onClick: () => navigate('/services') },
    { title: 'Total Providers', value: s.totalProviders ?? 0, icon: <TeamOutlined />, color: '#13c2c2', onClick: () => navigate('/providers') },
    { title: 'Total Customers', value: s.totalCustomers ?? 0, icon: <UserOutlined />, color: '#eb2f96', onClick: () => navigate('/customers') },
  ];

  const providerBreakdown = [
    { label: 'Pending Approvals', value: s.pendingProviders, color: '#fa8c16', icon: <ClockCircleOutlined /> },
    { label: 'Approved', value: s.approvedProviders, color: '#52c41a', icon: <CheckCircleOutlined /> },
    { label: 'Rejected', value: s.rejectedProviders, color: '#ff4d4f', icon: <CloseCircleOutlined /> },
    { label: 'Online Now', value: s.onlineProviders, color: '#13c2c2', icon: <WifiOutlined /> },
  ];

  const bookingBreakdown = [
    { label: 'Pending', value: s.pendingBookings, color: '#fa8c16' },
    { label: 'Confirmed', value: s.confirmedBookings, color: '#1890ff' },
    { label: 'In Progress', value: s.inProgressBookings, color: '#2f54eb' },
    { label: 'Completed', value: s.completedBookings, color: '#52c41a' },
    { label: 'Cancelled', value: s.cancelledBookings, color: '#ff4d4f' },
  ];

  return (
    <PageWrap>
      <WelcomeCard>
        <WelcomeTitle level={4}>
          Welcome back{_get(admin, 'mobile') ? `, ${admin.mobile}` : ''}
        </WelcomeTitle>
        <WelcomeSub>Here is your Services Marketplace overview.</WelcomeSub>
      </WelcomeCard>

      <Row gutter={[16, 16]}>
        {statCards.map((card) => (
          <Col xs={24} sm={12} md={8} lg={4} xl={4} key={card.title}>
            <StatCard
              $color={card.color}
              $clickable={!!card.onClick}
              hoverable={!!card.onClick}
              onClick={card.onClick}
            >
              <StatCardInner>
                <StatIconWrap $color={card.color}>{card.icon}</StatIconWrap>
                <div>
                  <StatLabel>{card.title}</StatLabel>
                  <StatValue>{card.value}</StatValue>
                </div>
              </StatCardInner>
            </StatCard>
          </Col>
        ))}
      </Row>

      <SectionRow gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <BreakdownCard title="Provider Status">
            <BreakdownList>
              {providerBreakdown.map((item) => (
                <BreakdownRow key={item.label}>
                  <Space>
                    <span style={{ color: item.color, fontSize: 16 }}>{item.icon}</span>
                    <Text>{item.label}</Text>
                  </Space>
                  <Tag color={item.color} style={{ minWidth: 36, textAlign: 'center', fontWeight: 600, fontSize: 14 }}>
                    {item.value ?? 0}
                  </Tag>
                </BreakdownRow>
              ))}
            </BreakdownList>
          </BreakdownCard>
        </Col>

        <Col xs={24} md={8}>
          <BreakdownCard title="Booking Status">
            <BreakdownList>
              {bookingBreakdown.map((item) => (
                <BreakdownRow key={item.label}>
                  <Text>{item.label}</Text>
                  <Tag color={item.color} style={{ minWidth: 36, textAlign: 'center', fontWeight: 600, fontSize: 14 }}>
                    {item.value ?? 0}
                  </Tag>
                </BreakdownRow>
              ))}
            </BreakdownList>
          </BreakdownCard>
        </Col>

        <Col xs={24} md={8}>
          <QuickStatsCard title="Quick Stats">
            <ProgressWrap>
              <Progress
                type="dashboard"
                percent={completionRate}
                format={(pct) => `${pct}%`}
                strokeColor={{ '0%': '#108ee9', '100%': '#52c41a' }}
                size={120}
              />
              <ProgressLabel>
                <Text type="secondary">Booking Completion Rate</Text>
              </ProgressLabel>
            </ProgressWrap>
            <DividerWrap />
            <ActiveServicesRow>
              <Space>
                <RiseOutlined style={{ color: '#52c41a' }} />
                <Text>Active Services</Text>
              </Space>
              <Text strong>
                {s.activeServices ?? 0} / {s.totalServices ?? 0}
              </Text>
            </ActiveServicesRow>
          </QuickStatsCard>
        </Col>
      </SectionRow>

      <TableSection gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="Recent Bookings" extra={<a onClick={() => navigate('/bookings')}>View All</a>}>
            {recentBookings.length > 0 ? (
              <Table
                columns={bookingColumns}
                dataSource={recentBookings}
                pagination={false}
                size="small"
                scroll={{ x: 600 }}
              />
            ) : (
              <Text type="secondary">No bookings yet.</Text>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Recent Providers" extra={<a onClick={() => navigate('/providers')}>View All</a>}>
            {recentProviders.length > 0 ? (
              <Table columns={providerColumns} dataSource={recentProviders} pagination={false} size="small" />
            ) : (
              <Text type="secondary">No providers registered yet.</Text>
            )}
          </Card>
        </Col>
      </TableSection>
    </PageWrap>
  );
};

export default Dashboard;
