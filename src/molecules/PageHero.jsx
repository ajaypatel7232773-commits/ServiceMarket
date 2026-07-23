import styled from 'styled-components';
import { Typography } from 'antd';

const { Title, Text } = Typography;

const BREAKPOINT_MOBILE = '768px';

const HeroOuter = styled.div`
  background: var(--color-bg);
  padding: 32px 24px 40px;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 24px 16px 32px;
  }
`;

const HeroSection = styled.div`
  position: relative;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  max-width: 1000px;
  margin: 0 auto;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-md), 0 0 0 1px rgba(46, 78, 66, 0.06);
  background: linear-gradient(
      125deg,
      rgba(46, 78, 66, 0.94) 0%,
      rgba(46, 78, 66, 0.88) 45%,
      rgba(61, 107, 90, 0.85) 100%
    ),
    url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200') center/cover no-repeat;
  color: var(--color-white);

  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 50%;
    height: 100%;
    background: linear-gradient(
      105deg,
      transparent 30%,
      rgba(255, 255, 255, 0.06) 70%,
      rgba(255, 255, 255, 0.02) 100%
    );
    pointer-events: none;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    min-height: 240px;
  }
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 1;
  padding: 48px 32px;
  width: 100%;
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 36px 24px;
  }
`;

const HeroTitle = styled(Title)`
  font-family: var(--font-heading) !important;
  font-size: clamp(1.75rem, 4vw, 2.5rem) !important;
  font-weight: 600 !important;
  line-height: 1.25 !important;
  letter-spacing: 0.02em;
  margin: 0 auto 20px !important;
  color: var(--color-white) !important;

  &.ant-typography {
    color: var(--color-white) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 1.5rem !important;
    margin: 0 auto 14px !important;
  }
`;

const HeroAccent = styled.div`
  width: 64px;
  height: 4px;
  margin: 0 auto 20px;
  border-radius: 2px;
  background: var(--color-accent);
  box-shadow: 0 0 12px rgba(122, 191, 111, 0.4);

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    margin: 0 auto 14px;
  }
`;

const HeroSubtitle = styled(Text)`
  font-family: var(--font-body) !important;
  font-size: 1.05rem !important;
  line-height: 1.55 !important;
  color: var(--color-white) !important;
  max-width: 520px;
  margin: 0 auto;
  display: block;
  opacity: 0.98;

  &.ant-typography {
    color: var(--color-white) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 0.95rem !important;
  }
`;

const PageHero = ({ title, subtitle }) => (
  <HeroOuter>
    <HeroSection>
      <HeroContent>
        <HeroTitle level={1}>{title}</HeroTitle>
        <HeroAccent />
        {subtitle && <HeroSubtitle>{subtitle}</HeroSubtitle>}
      </HeroContent>
    </HeroSection>
  </HeroOuter>
);

export default PageHero;