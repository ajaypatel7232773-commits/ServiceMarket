import { useHistory } from 'react-router-dom';
import styled from 'styled-components';
import { Typography, Button } from 'antd';
import {
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  WhatsAppOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import _map from 'lodash/map';

const { Text } = Typography;

/* Mobile-first breakpoints */
const BP_SM = '480px';
const BP_MD = '768px';
const BP_LG = '1024px';

const ADDRESS =
  '7th Floor, Sample Tower, Tech Park, Service Road, Block A, Sector 21, Gurugram, Haryana 122001';
const EMAIL = 'support@quickserve.in';
const PHONE = '+91 9106919279';
const WORKING_DAYS = 'Monday - Sunday';
const WORKING_HOURS = '7:00 AM - 9:00 PM (IST)';

const SOCIAL_LINKS = [
  { icon: FacebookOutlined, href: 'https://facebook.com', label: 'Facebook' },
  { icon: TwitterOutlined, href: 'https://twitter.com', label: 'Twitter' },
  { icon: InstagramOutlined, href: 'https://instagram.com', label: 'Instagram' },
  { icon: WhatsAppOutlined, href: 'https://wa.me/9106919279', label: 'WhatsApp' },
  // { icon: YoutubeOutlined, href: 'https://youtube.com', label: 'YouTube' },
];

const Outer = styled.footer`
  width: 100%;
  max-width: 100vw;
  box-sizing: border-box;
  background: var(--color-footer-dark-bg);
  color: var(--color-footer-dark-text);
  padding: clamp(28px, 5vw, 48px) clamp(14px, 4vw, 32px) clamp(22px, 4vw, 36px);
  text-align: center;
  overflow-x: hidden;
`;

const Inner = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
`;

const BrandLogo = styled.div`
  font-family: var(--font-heading);
  font-size: clamp(1.6rem, 4.2vw, 2.35rem);
  font-weight: 700;
  color: var(--color-footer-dark-text);
  letter-spacing: 0.04em;
  margin-bottom: clamp(14px, 3vw, 22px);
  text-decoration: none !important;
`;

const AddressBlock = styled.p`
  max-width: min(560px, 100%);
  margin: 0 auto clamp(20px, 4vw, 28px);
  padding: 0 4px;
  font-size: clamp(0.82rem, 2.2vw, 0.95rem);
  line-height: 1.6;
  color: var(--color-footer-dark-accent);
  text-decoration: none;
`;

const SocialRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: clamp(10px, 3vw, 18px);
  margin-bottom: clamp(22px, 4vw, 32px);
`;

const SocialAnchor = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: clamp(38px, 10vw, 44px);
  height: clamp(38px, 10vw, 44px);
  border-radius: 50%;
  flex-shrink: 0;
  color: var(--color-footer-dark-text) !important;
  font-size: clamp(18px, 4.5vw, 21px);
  background: rgba(255, 255, 255, 0.1);
  text-decoration: none !important;
  transition: background 0.2s, transform 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    color: var(--color-footer-dark-text) !important;
    text-decoration: none !important;
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 2px solid var(--color-footer-dark-accent);
    outline-offset: 2px;
  }
`;

const ContactList = styled.div`
  width: 100%;
  max-width: min(640px, 100%);
  margin: 0 auto clamp(22px, 4vw, 32px);
  text-align: left;
  padding: 0 4px;
`;

/* No row underlines; web = 3 columns (icon | label | value), mobile = value under label */
const ContactRow = styled.div`
  display: grid;
  grid-template-columns: 28px 1fr auto;
  gap: 8px 14px;
  align-items: center;
  padding: clamp(10px, 2vw, 14px) 0;
  font-size: clamp(0.8rem, 2.1vw, 0.9rem);
  border-bottom: none;

  @media (max-width: ${BP_MD}) {
    grid-template-columns: 26px 1fr;
    grid-template-rows: auto auto;
    align-items: start;
    gap: 6px 10px;

    ${'' /* icon + label on first row */}
    & > *:first-child {
      grid-row: 1;
      grid-column: 1;
    }

    & > *:nth-child(2) {
      grid-row: 1;
      grid-column: 2;
    }

    & > .contact-value {
      grid-row: 2;
      grid-column: 1 / -1;
      padding-left: 34px;
      text-align: left !important;
      justify-self: start;
    }
  }

  @media (max-width: ${BP_SM}) {
    & > .contact-value {
      padding-left: 0;
      margin-left: 34px;
      max-width: calc(100% - 34px);
    }
  }
`;

const ContactIcon = styled.span`
  color: var(--color-footer-dark-text);
  font-size: 16px;
  line-height: 1.2;
  padding-top: 1px;

  @media (max-width: ${BP_MD}) {
    padding-top: 3px;
  }
`;

const ContactLabel = styled.span`
  color: var(--color-footer-dark-muted);
  font-weight: 500;
`;

const ContactValue = styled.a`
  color: var(--color-footer-dark-accent) !important;
  text-decoration: none !important;
  word-break: break-word;
  text-align: right;

  @media (max-width: ${BP_MD}) {
    text-align: left !important;
  }

  &:hover {
    color: #79b8ff !important;
    text-decoration: none !important;
  }
`;

const ContactValueText = styled.span`
  color: var(--color-footer-dark-accent);
  text-align: right;

  @media (max-width: ${BP_MD}) {
    text-align: left !important;
  }
`;

const AppStoreRow = styled.div`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
  max-width: 420px;
  margin: 0 auto clamp(22px, 4vw, 30px);
  padding: 0 8px;

  @media (min-width: ${BP_SM}) {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    max-width: 560px;
  }

  @media (min-width: ${BP_LG}) {
    max-width: 640px;
    gap: 16px;
  }
`;

const StoreBtn = styled.a`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-width: 0;
  padding: 12px 18px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 999px;
  color: var(--color-footer-dark-text) !important;
  font-size: 0.68rem;
  line-height: 1.35;
  letter-spacing: 0.02em;
  text-decoration: none !important;
  background: rgba(0, 0, 0, 0.45);
  transition: border-color 0.2s, background 0.2s;

  @media (min-width: ${BP_SM}) {
    flex: 1 1 200px;
    max-width: 280px;
  }

  &:hover {
    border-color: rgba(255, 255, 255, 0.65);
    background: rgba(0, 0, 0, 0.6);
    color: var(--color-footer-dark-text) !important;
    text-decoration: none !important;
  }

  strong {
    display: block;
    font-size: 0.92rem;
    font-weight: 600;
    margin-top: 4px;
  }
`;

const FooterNav = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  justify-content: center;
  align-items: center;
  margin-bottom: 14px;
  padding: 0 8px;
`;

const FooterLink = styled(Button).attrs({ type: 'link' })`
  color: var(--color-footer-dark-muted) !important;
  font-size: clamp(12px, 2.5vw, 13px) !important;
  padding: 0 2px !important;
  height: auto !important;
  text-decoration: none !important;

  &:hover {
    color: var(--color-footer-dark-accent) !important;
    text-decoration: none !important;
  }
`;

const Copyright = styled(Text)`
  display: block;
  font-size: clamp(0.72rem, 2vw, 0.8rem) !important;
  line-height: 1.5 !important;
  color: var(--color-footer-dark-muted) !important;
  padding: 0 12px;
`;

const Footer = () => {
  const history = useHistory();

  return (
    <Outer>
      <Inner>
        <BrandLogo>QuickServe</BrandLogo>

        <AddressBlock>{ADDRESS}</AddressBlock>

        <SocialRow>
          {_map(SOCIAL_LINKS, (social) => {
            const IconComp = social.icon;
            return (
              <SocialAnchor
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
              >
                <IconComp />
              </SocialAnchor>
            );
          })}
        </SocialRow>

        <ContactList>
          <ContactRow>
            <ContactIcon>
              <MailOutlined />
            </ContactIcon>
            <ContactLabel>Email</ContactLabel>
            <ContactValue className="contact-value" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </ContactValue>
          </ContactRow>
          <ContactRow>
            <ContactIcon>
              <PhoneOutlined />
            </ContactIcon>
            <ContactLabel>Phone Number</ContactLabel>
            <ContactValue className="contact-value" href={`tel:${PHONE.replace(/\D/g, '')}`}>
              {PHONE}
            </ContactValue>
          </ContactRow>
          <ContactRow>
            <ContactIcon>
              <CalendarOutlined />
            </ContactIcon>
            <ContactLabel>Working Days</ContactLabel>
            <ContactValueText className="contact-value">{WORKING_DAYS}</ContactValueText>
          </ContactRow>
          <ContactRow>
            <ContactIcon>
              <ClockCircleOutlined />
            </ContactIcon>
            <ContactLabel>Working Hours</ContactLabel>
            <ContactValueText className="contact-value">{WORKING_HOURS}</ContactValueText>
          </ContactRow>
        </ContactList>

        {/* <AppStoreRow>
          <StoreBtn href="#" onClick={(e) => e.preventDefault()} aria-label="Get it on Google Play">
            GET IT ON
            <strong>Google Play</strong>
          </StoreBtn>
          <StoreBtn href="#" onClick={(e) => e.preventDefault()} aria-label="Download on the App Store">
            Download on the
            <strong>App Store</strong>
          </StoreBtn>
        </AppStoreRow> */}

        <FooterNav>
          <FooterLink onClick={() => history.push('/about')}>About</FooterLink>
          <FooterLink onClick={() => history.push('/contact')}>Contact</FooterLink>
          <FooterLink onClick={() => history.push('/privacy')}>Privacy Policy</FooterLink>
        </FooterNav>

        <Copyright>
          © 2016–{new Date().getFullYear()} QuickServe Services. All rights reserved.
        </Copyright>
      </Inner>
    </Outer>
  );
};

export default Footer;
