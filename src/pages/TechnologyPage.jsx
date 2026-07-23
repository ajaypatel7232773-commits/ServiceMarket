import styled from 'styled-components';
import { Layout, Row, Col, Typography } from 'antd';
import { CloudOutlined, SafetyOutlined, ThunderboltOutlined, MobileOutlined } from '@ant-design/icons';
import PageHero from '../molecules/PageHero';
import ContentSection from '../molecules/ContentSection';

const { Content } = Layout;
const { Text } = Typography;

const BREAKPOINT_MOBILE = '768px';

const MainSection = styled(Content)`
  padding: 40px 24px 64px !important;
  margin: 0 auto;
  background: transparent !important;
  width: 100%;
  box-sizing: border-box;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 24px 16px 48px !important;
  }
`;

const TechCard = styled.div`
  padding: 24px 20px;
  border-radius: var(--radius);
  background: var(--color-bg);
  border: 1px solid rgba(46, 78, 66, 0.12);
  height: 100%;
  text-align: center;
  transition: box-shadow 0.2s;
  &:hover {
    box-shadow: var(--shadow-md);
  }
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
  }
`;

const TechIcon = styled.div`
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: var(--color-primary);
  color: var(--color-off-white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
`;

const TechTitle = styled(Text)`
  display: block;
  font-weight: 600 !important;
  font-size: 1.1rem !important;
  color: var(--color-primary) !important;
  margin-bottom: 8px;
  &.ant-typography {
    color: var(--color-primary) !important;
  }
`;

const TechDesc = styled(Text)`
  font-size: 0.9rem !important;
  line-height: 1.6 !important;
  color: var(--color-text-muted) !important;
  &.ant-typography {
    color: var(--color-text-muted) !important;
  }
`;

const TECH_ITEMS = [
  { icon: CloudOutlined, title: 'Cloud platform', desc: 'Secure, scalable infrastructure for your data and bookings.' },
  { icon: SafetyOutlined, title: 'Secure payments', desc: 'Razorpay-powered payments with verification and refund support.' },
  { icon: ThunderboltOutlined, title: 'Fast booking', desc: 'Book services in a few clicks and get confirmed schedules.' },
  { icon: MobileOutlined, title: 'Mobile-friendly', desc: 'Use the platform on any device—phone, tablet, or desktop.' },
];

const TechnologyPage = ({ title = true }) => (
  <>
    {title && (
      <PageHero title="Technology" subtitle="Built on modern, reliable technology to serve farmers and providers." />
    )}
    <MainSection>
      <ContentSection title="How we build it">
        <ContentSection.Text>
          We use a secure backend, clear APIs, and a responsive frontend so that booking
          Services is simple and trustworthy. Payments are processed through Razorpay.
        </ContentSection.Text>
      </ContentSection>
      <ContentSection title="What powers us">
        <Row gutter={[24, 24]}>
          {TECH_ITEMS.map(({ icon: Icon, title, desc }) => (
            <Col xs={24} sm={12} md={12} lg={6} key={title}>
              <TechCard>
                <TechIcon><Icon /></TechIcon>
                <TechTitle strong>{title}</TechTitle>
                <TechDesc>{desc}</TechDesc>
              </TechCard>
            </Col>
          ))}
        </Row>
      </ContentSection>
    </MainSection>
  </>
);

export default TechnologyPage;