import { useHistory } from 'react-router-dom';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import { Typography, Row, Col, Button } from 'antd';
import {  ToolOutlined, BulbOutlined, ThunderboltOutlined, SafetyOutlined, CheckCircleOutlined,} from '@ant-design/icons';

const { Title, Text } = Typography;

const BREAKPOINT_MOBILE = '768px';
const CARD_RADIUS = '16px';

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const slideLeft = {
  hidden: { opacity: 0, x: -28 },
  visible: { opacity: 1, x: 0 },
};

const slideRight = {
  hidden: { opacity: 0, x: 28 },
  visible: { opacity: 1, x: 0 },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

const Section = styled(motion.section)`
  padding: 15px 24px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
  }
`;

const HeroSection = styled(Section)`
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px 0px;
  }
`;

const HeroLeft = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    text-align: center;
    margin-bottom: 36px;
  }
`;

const HeroTitle = styled(Title)`
  font-family: var(--font-heading) !important;
  font-size: clamp(1.5rem, 4vw, 2.35rem) !important;
  font-weight: 600 !important;
  color: var(--color-primary) !important;
  margin: 0 0 16px !important;

  &.ant-typography {
    color: var(--color-primary) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    text-align: center !important;
  }
`;

const HeroSub = styled(Text)`
  font-size: 1.08rem !important;
  line-height: 1.55 !important;
  color: var(--color-text-muted) !important;
  display: block;
  margin-bottom: 20px !important;

  &.ant-typography {
    color: var(--color-text-muted) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    text-align: center !important;
  }
`;

const HeroMission = styled(Text)`
  font-size: 1rem !important;
  line-height: 1.7 !important;
  color: var(--color-text-muted) !important;
  display: block;

  &.ant-typography {
    color: var(--color-text-muted) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    text-align: center !important;
  }
`;

const HeroImageWrap = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(46, 78, 66, 0.15);
  aspect-ratio: 4/3;
  max-height: -webkit-fill-available;
  background: var(--color-bg);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    max-height: 280px;
  }
`;

const SectionTitle = styled(Title)`
  font-family: var(--font-heading) !important;
  font-size: 1.5rem !important;
  color: var(--color-primary) !important;
  margin-bottom: 24px !important;

  &.ant-typography {
    color: var(--color-primary) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 1.25rem !important;
    margin-bottom: 18px !important;
  }
`;

const AltRow = styled(Row)`
  margin-bottom: 20px;
  align-items: center;

  &:last-of-type {
    margin-bottom: 0;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    margin-bottom: 0px;
  }
`;

const AltImageWrap = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(46, 78, 66, 0.12);
  aspect-ratio: 4/3;
  background: var(--color-bg);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const AltText = styled(motion.div)`
  padding: 0 24px;

  .ant-typography {
    font-size: 1rem !important;
    line-height: 1.7 !important;
    color: var(--color-text-muted) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 0px 0px 20px 0px;
    text-align: center;
  }
`;

const OfferCard = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  height: 100%;
  background: var(--color-white);
  border: 1px solid rgba(0, 0, 0, 0.06);
  padding: 32px 24px;
  text-align: center;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 28px 20px;
  }
`;

const OfferIcon = styled.div`
  width: 56px;
  height: 56px;
  margin: 0 auto 20px;
  border-radius: 50%;
  background: rgba(102, 158, 113, 0.12);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
`;

const OfferCardTitle = styled(Text)`
  font-size: 1.12rem !important;
  font-weight: 600 !important;
  color: var(--color-text) !important;
  display: block;
  margin-bottom: 10px !important;
`;

const OfferCardDesc = styled(Text)`
  font-size: 0.95rem !important;
  line-height: 1.55 !important;
  color: var(--color-text-muted) !important;
  display: block;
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
  margin-bottom: 32px !important;

  &.ant-typography {
    color: var(--color-primary) !important;
  }
`;

const TrustList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  max-width: 560px;
  margin: 0 auto;

  li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 0;
    font-size: 1rem;
    color: var(--color-text);
    line-height: 1.5;
  }
  .anticon {
    color: var(--color-primary);
    font-size: 20px;
    flex-shrink: 0;
  }
`;

const CtaSection = styled(Section)`
  padding: 0px 20px 20px 20px;
  text-align: center;
  background: rgba(102, 158, 113, 0.08);

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
  }
`;

const CtaBtn = styled(Button)`
  background: var(--color-primary) !important;
  border-color: var(--color-primary) !important;
  color: var(--color-white) !important;
  font-weight: 600 !important;
  height: 46px;
  padding: 0 32px;
  border-radius: ${CARD_RADIUS};

  &:hover {
    background: var(--color-primary-light) !important;
    border-color: var(--color-primary-light) !important;
    color: var(--color-white) !important;
  }
`;

const OFFER_ITEMS = [
  { icon: <ToolOutlined />, title: 'Equipment Rental', desc: 'Access tractors, harvesters, and farm machinery from verified providers. Book by hour, day, or acre.' },
  { icon: <BulbOutlined />, title: 'Expert Advisory', desc: 'Connect with advisors for crop planning, pest management, and sustainable farming practices.' },
  { icon: <ThunderboltOutlined />, title: 'Irrigation Solutions', desc: 'Find irrigation and water management services to keep your crops healthy and productive.' },
  { icon: <SafetyOutlined />, title: 'Trusted Providers', desc: 'Every provider is verified. Clear rates, no hidden fees—book with confidence.' },
];

const TRUST_ITEMS = [
  'Transparent Pricing',
  'Verified Service Providers',
  'Easy Online Booking',
  'Dedicated Support',
];

const HERO_IMAGE = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800';
const EQUIPMENT_IMAGE = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600';
const FARMLAND_IMAGE = 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?w=600';

const AboutPage = () => {
  const history = useHistory();

  return (
    <>
      <HeroSection
        initial="hidden"
        animate="visible"
        variants={stagger}
      >
        <Row gutter={[48, 0]} align="middle">
          <Col xs={24} lg={12}>
            <HeroLeft>
              <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
                <HeroTitle level={1}>About QuickServe</HeroTitle>
              </motion.div>
              <motion.div variants={fadeUp} transition={{ duration: 0.5, delay: 0.08 }}>
                <HeroSub>Empowering farmers with smart agricultural services across India.</HeroSub>
              </motion.div>
              <motion.div variants={fadeUp} transition={{ duration: 0.5, delay: 0.16 }}>
                <HeroMission>
                  We connect farmers with verified service providers for equipment rental, expert advice, irrigation, and labour—so you can focus on what matters: growing.
                </HeroMission>
              </motion.div>
            </HeroLeft>
          </Col>
          <Col xs={24} lg={12}>
            <HeroImageWrap
              variants={fadeIn}
              transition={{ duration: 0.6, delay: 0.2 }}
              animate={{
                y: [0, -6, 0],
                transition: { duration: 3.5, repeat: Infinity, repeatType: 'reverse' },
              }}
            >
              <img src={HERO_IMAGE} alt="Agriculture" />
            </HeroImageWrap>
          </Col>
        </Row>
      </HeroSection>

      <Section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={stagger}
        style={{ background: 'var(--color-bg)' }}
      >
        <SectionTitle level={2} style={{ textAlign: 'center', marginBottom: 44 }}>Our Mission</SectionTitle>
        <AltRow gutter={[48, 32]}>
          <Col xs={24} md={12}>
            <AltImageWrap
              variants={slideLeft}
              transition={{ duration: 0.5 }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <img src={EQUIPMENT_IMAGE} alt="Modern farming equipment" />
            </AltImageWrap>
          </Col>
          <Col xs={24} md={12}>
            <AltText
              variants={slideRight}
              transition={{ duration: 0.5 }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <Title level={3} style={{ color: 'var(--color-text)', marginBottom: 16 }}>Our Vision</Title>
              <Text>
                We believe every farmer deserves access to reliable equipment and expert support. QuickServe brings together verified providers and transparent pricing so you can book tractor rental, crop spraying, and advisory services in one place.
              </Text>
            </AltText>
          </Col>
        </AltRow>
        <AltRow gutter={[48, 0]}>
          <Col xs={24} md={12}>
            <AltText
              variants={slideLeft}
              transition={{ duration: 0.5 }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <Title level={3} style={{ color: 'var(--color-text)', marginBottom: 16 }}>Our Commitment</Title>
              <Text>
                From smallholders to large farms, we are committed to making agricultural services accessible. We verify every provider and keep pricing clear—so you can plan with confidence and get work done on time.
              </Text>
            </AltText>
          </Col>
          <Col xs={24} md={12}>
            <AltImageWrap
              variants={slideRight}
              transition={{ duration: 0.5 }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <img src={FARMLAND_IMAGE} alt="Green farmland" />
            </AltImageWrap>
          </Col>
        </AltRow>
      </Section>

      <Section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={stagger}
      >
        <SectionTitle level={2} style={{ textAlign: 'center', marginBottom: 40 }}>What We Offer</SectionTitle>
        <Row gutter={[24, 24]}>
          {OFFER_ITEMS.map((item, i) => (
            <Col xs={24} sm={12} lg={6} key={i}>
              <OfferCard
                variants={fadeUp}
                transition={{ duration: 0.4 }}
                whileHover={{ y: -6, boxShadow: '0 12px 28px rgba(46, 78, 66, 0.12)' }}
              >
                <OfferIcon>{item.icon}</OfferIcon>
                <OfferCardTitle>{item.title}</OfferCardTitle>
                <OfferCardDesc>{item.desc}</OfferCardDesc>
              </OfferCard>
            </Col>
          ))}
        </Row>
      </Section>

      <TrustSection
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-50px' }}
        variants={fadeIn}
        transition={{ duration: 0.5 }}
      >
        <TrustInner>
          <TrustTitle level={2}>Why Farmers Trust Us</TrustTitle>
          <TrustList>
            {TRUST_ITEMS.map((text, i) => (
              <li key={i}>
                <CheckCircleOutlined />
                {text}
              </li>
            ))}
          </TrustList>
        </TrustInner>
      </TrustSection>

      <CtaSection
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeIn}
      >
        <Title level={2} style={{ color: 'var(--color-primary)', marginBottom: 24 }}>
          Join QuickServe Today
        </Title>
        <CtaBtn type="primary" size="large" onClick={() => history.push('/services')}>
          Get Started
        </CtaBtn>
      </CtaSection>
    </>
  );
};

export default AboutPage;