import { useEffect, useState, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import styled from 'styled-components';
import { Layout, Typography, Row, Col, Button, Space, Grid } from 'antd';
import { ToolOutlined, BulbOutlined, ThunderboltOutlined, SafetyOutlined, SearchOutlined, CalendarOutlined, CheckCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const BREAKPOINT_MOBILE = '768px';
const CARD_RADIUS = '16px';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const slideLeft = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0 },
};

const slideRight = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0 },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

function useCountUp(end, duration = 1500, startOnView = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!startOnView || !inView) return;
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [end, duration, inView, startOnView]);

  return [count, ref];
}

const PageWrapper = styled(Layout)`
  padding: 0;
  min-height: auto;
  background: transparent;
  width: 100%;
`;

const Section = styled(motion.section)`
  padding: 15px 24px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 15px 16px;
  }
`;

const HeroSection = styled(Section)`
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 15px 16px 0px;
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
  font-size: clamp(1.5rem, 3.8vw, 2.5rem) !important;
  font-weight: 700 !important;
  line-height: 1.22 !important;
  color: var(--color-text) !important;
  margin: 0 0 20px !important;

  &.ant-typography {
    color: var(--color-text) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    text-align: center !important;
    margin: 0 auto 14px !important;
  }
`;

const HeroSub = styled(Text)`
  font-size: 1.08rem !important;
  line-height: 1.65 !important;
  color: var(--color-text-muted) !important;
  display: block;
  margin-bottom: 32px !important;

  &.ant-typography {
    color: var(--color-text-muted) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    text-align: center !important;
    margin: 0 auto 15px !important;
  }
`;

const HeroCta = styled(Space)`
  flex-wrap: wrap;
  gap: 12px !important;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    justify-content: center;
  }
`;

const BtnPrimary = styled(Button)`
  background: var(--color-primary); !important;
  border-color: var(--color-primary); !important;
  color: var(--color-white) !important;
  font-weight: 600 !important;
  height: 48px;
  padding: 0 28px;
  border-radius: ${CARD_RADIUS};

  &:hover {
    background: var(--color-primary); !important;
    border-color: var(--color-primary); !important;
    color: var(--color-white) !important;
  }
`;

const BtnSecondary = styled(Button)`
  border-color: var(--color-primary); !important;
  color: var(--color-primary); !important;
  font-weight: 600 !important;
  height: 48px;
  padding: 0 28px;
  border-radius: ${CARD_RADIUS};

  &:hover {
    border-color: var(--color-primary); !important;
    color: var(--color-primary); !important;
  }
`;

const HeroImageWrap = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(46, 78, 66, 0.18);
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
    aspect-ratio: 16/10;
  }
`;

const SectionTitle = styled(Title)`
  font-family: var(--font-heading) !important;
  font-size: 1.6rem !important;
  color: var(--color-primary); !important;
  text-align: center !important;
  margin-bottom: 20px !important;

  &.ant-typography {
    color: var(--color-primary); !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 1.3rem !important;
    margin-bottom: 25px !important;
  }
`;

const AltRow = styled(Row)`
  margin-bottom: 60px;
  &:last-of-type {
    margin-bottom: 0;
  }
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    margin-bottom: 40px;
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
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 5px 0 0;
    text-align: center;
  }
`;

const FeatureCard = styled(motion.div)`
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

const FeatureIcon = styled.div`
  width: 64px;
  height: 64px;
  margin: 0 auto 20px;
  border-radius: 50%;
  background: rgba(82, 196, 26, 0.12);
  color: var(--color-primary);;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
`;

const FeatureCardTitle = styled(Text)`
  font-size: 1.12rem !important;
  font-weight: 600 !important;
  color: var(--color-text) !important;
  display: block;
  margin-bottom: 10px !important;
`;

const FeatureCardDesc = styled(Text)`
  font-size: 0.95rem !important;
  line-height: 1.55 !important;
  color: var(--color-text-muted) !important;
  display: block;
`;

const StepCard = styled(motion.div)`
  border-radius: ${CARD_RADIUS};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  padding: 28px 24px;
  text-align: center;
  background: var(--color-white);
  border: 1px solid rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: 0 8px 24px rgba(82, 196, 26, 0.15);
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 24px 20px;
  }
`;

const StepIcon = styled.div`
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: rgba(82, 196, 26, 0.12);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
`;

const StatsSection = styled(motion.section)`
  width: 100%;
  padding: 20px 24px;
  background: linear-gradient(135deg, var(--color-primary); 0%, var(--color-primary); 100%);
  margin: 0;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
  }
`;

const StatsInner = styled.div`
  margin: 0 auto;
`;

const StatItem = styled(motion.div)`
  text-align: center;
  color: var(--color-primary);

  .number {
    font-size: clamp(1.75rem, 4vw, 2.5rem);
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 4px;
  }
  .label {
    font-size: 0.95rem;
    opacity: 0.95;
  }
`;

const CtaSection = styled(motion.section)`
  width: 100%;
  padding: 80px 24px;
  text-align: center;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200') center/cover no-repeat;
    z-index: 0;
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1;
  }

  .cta-content {
    position: relative;
    z-index: 2;
    max-width: 640px;
    margin: 0 auto;
  }

  .cta-title {
    font-family: var(--font-heading) !important;
    font-size: clamp(1.5rem, 3.5vw, 2rem) !important;
    font-weight: 600 !important;
    color: var(--color-white) !important;
    margin: 0 0 28px !important;
    line-height: 1.3 !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 56px 16px;
  }
`;

const FEATURE_ITEMS = [
  { icon: <ThunderboltOutlined />, title: 'Electrical', desc: 'Wiring, repairs, and installations from verified electricians.' },
  { icon: <ToolOutlined />, title: 'Plumbing & RO', desc: 'Fixes, installations, and water purifier service when you need it.' },
  { icon: <BulbOutlined />, title: 'AC & Appliances', desc: 'AC repair and appliance servicing by trained technicians.' },
  { icon: <SafetyOutlined />, title: 'Verified Professionals', desc: 'Every professional is vetted so you can book with confidence.' },
];

const STEPS_ITEMS = [
  { title: 'Choose Service', description: 'Browse electricians, plumbers, AC repair, carpentry, and more.', icon: <SearchOutlined /> },
  { title: 'Book Online', description: 'Pick a date, professional, and confirm in minutes.', icon: <CalendarOutlined /> },
  { title: 'Get Work Done', description: 'Professional arrives at your location as scheduled.', icon: <CheckCircleOutlined /> },
];

const STATS = [
  { end: 10000, suffix: '+', label: 'Customers Served' },
  { end: 500, suffix: '+', label: 'Verified Professionals' },
  { end: 50, suffix: '+', label: 'Areas Covered' },
  { end: 24, suffix: '/7', label: 'Support' },
];

const HERO_IMAGE = 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800';
const PLUMBER_IMAGE = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600';
const CARPENTER_IMAGE = 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600';

const HomePage = () => {
  const history = useHistory();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const sectionRef = useRef(null);
  const sectionInView = useInView(sectionRef, { once: true, margin: '-80px' });

  return (
    <PageWrapper>
      <HeroSection
        initial="hidden"
        animate="visible"
        variants={stagger}
      >
        <Row gutter={[48, 32]} align="middle">
          <Col xs={24} lg={12} order={isMobile ? 2 : 1}>
            <HeroLeft>
              <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
                <HeroTitle level={1}>Book Trusted Professionals Near You</HeroTitle>
              </motion.div>
              <motion.div variants={fadeUp} transition={{ duration: 0.5, delay: 0.1 }}>
                <HeroSub>
                  Electrician, Plumber, AC Repair, RO Service, Carpenter & Painter — all in one place.
                </HeroSub>
              </motion.div>
              <motion.div variants={fadeUp} transition={{ duration: 0.5, delay: 0.2 }}>
                <HeroCta size="middle">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                    <BtnPrimary type="primary" size="large" onClick={() => history.push('/services')}>
                      Browse Services
                    </BtnPrimary>
                  </motion.div>
                </HeroCta>
              </motion.div>
            </HeroLeft>
          </Col>
          <Col xs={24} lg={12} order={isMobile ? 1 : 2}>
            <HeroImageWrap
              variants={fadeIn}
              transition={{ duration: 0.6, delay: 0.2 }}
              animate={{
                y: [0, -8, 0],
                transition: { duration: 4, repeat: Infinity, repeatType: 'reverse' },
              }}
            >
              <img src={HERO_IMAGE} alt="Professional at work" />
            </HeroImageWrap>
          </Col>
        </Row>
      </HeroSection>

      <Section
        ref={sectionRef}
        initial="hidden"
        animate={sectionInView ? 'visible' : 'hidden'}
        variants={stagger}
        style={{ background: 'var(--color-bg)' }}
      >
        <SectionTitle level={2}>About Our Platform</SectionTitle>
        <AltRow gutter={[48, 32]}>
          <Col xs={24} md={12}>
            <AltImageWrap variants={slideLeft} transition={{ duration: 0.5 }}>
              <img src={PLUMBER_IMAGE} alt="Plumber repairing sink" />
            </AltImageWrap>
          </Col>
          <Col xs={24} md={12}>
            <AltText variants={slideRight} transition={{ duration: 0.5 }}>
              <Title level={3} style={{ color: 'var(--color-text)', marginBottom: 16 }}>Reliable Home Services When You Need Them</Title>
              <Text style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--color-text-muted)' }}>
                From plumbing and electrical to AC repair and carpentry, we connect you with verified professionals. Book by the hour or visit with transparent pricing and dedicated support.
              </Text>
            </AltText>
          </Col>
        </AltRow>
        <AltRow gutter={[48, 32]}>
          <Col xs={24} md={12} order={isMobile ? 2 : 1}>
            <AltText variants={slideLeft} transition={{ duration: 0.5 }}>
              <Title level={3} style={{ color: 'var(--color-text)', marginBottom: 16 }}>Skilled Pros Across Categories</Title>
              <Text style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--color-text-muted)' }}>
                Electricians, plumbers, AC technicians, carpenters, and painters—all vetted and ready to help. Book the right professional for your home or business with a few clicks.
              </Text>
            </AltText>
          </Col>
          <Col xs={24} md={12} order={isMobile ? 1 : 2}>
            <AltImageWrap variants={slideRight} transition={{ duration: 0.5 }}>
              <img src={CARPENTER_IMAGE} alt="Carpenter working" />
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
        <SectionTitle level={2}>What We Offer</SectionTitle>
        <Row gutter={[24, 24]}>
          {FEATURE_ITEMS.map((item, i) => (
            <Col xs={24} sm={12} lg={6} key={i}>
              <FeatureCard
                variants={fadeUp}
                transition={{ duration: 0.4 }}
                whileHover={{ y: -6, boxShadow: '0 12px 28px rgba(82, 196, 26, 0.15)' }}
              >
                <FeatureIcon>{item.icon}</FeatureIcon>
                <FeatureCardTitle>{item.title}</FeatureCardTitle>
                <FeatureCardDesc>{item.desc}</FeatureCardDesc>
              </FeatureCard>
            </Col>
          ))}
        </Row>
      </Section>

      <Section
        style={{ background: 'var(--color-bg)' }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={stagger}
      >
        <SectionTitle level={2}>How It Works</SectionTitle>
        <Row gutter={[24, 24]} justify="center">
          {STEPS_ITEMS.map((item, i) => (
            <Col xs={24} sm={8} key={i}>
              <StepCard
                variants={fadeUp}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <StepIcon>{item.icon}</StepIcon>
                <Text strong style={{ display: 'block', marginBottom: 8, fontSize: 16 }}>{item.title}</Text>
                <Text style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>{item.description}</Text>
              </StepCard>
            </Col>
          ))}
        </Row>
      </Section>

      <StatsSection
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-50px' }}
        variants={fadeIn}
        transition={{ duration: 0.5 }}
      >
        <StatsInner>
          <Row gutter={[32, 32]}>
            {STATS.map((stat, i) => (
              <StatWithCount key={i} {...stat} />
            ))}
          </Row>
        </StatsInner>
      </StatsSection>

      <CtaSection
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeIn}
        transition={{ duration: 0.6 }}
      >
        <div className="cta-content">
          <Title level={2} className="cta-title">
            Join QuickServe and Book Professionals
          </Title>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <BtnPrimary type="primary" size="large" onClick={() => history.push('/services')}>
              Explore Services
            </BtnPrimary>
          </motion.div>
        </div>
      </CtaSection>
    </PageWrapper>
  );
};

function StatWithCount({ end, suffix, label }) {
  const [count, ref] = useCountUp(end, 1800, true);
  return (
    <Col xs={12} md={6}>
      <StatItem ref={ref}>
        <div className="number">{count.toLocaleString()}{suffix}</div>
        <div className="label">{label}</div>
      </StatItem>
    </Col>
  );
}

export default HomePage;