import { Typography, Divider, List } from 'antd';
import styled from 'styled-components';

const { Title, Paragraph, Text } = Typography;

const BREAKPOINT_MOBILE = '768px';

const Section = styled.section`
  padding: 48px 24px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 40px 16px;
  }
`;

const HeroSection = styled(Section)`
  padding: 56px 24px 40px;
  text-align: center;
  background: linear-gradient(180deg, rgba(102, 158, 113, 0.12) 0%, transparent 70%);
  border-radius: 0 0 var(--radius) var(--radius);

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 48px 16px 36px;
  }
`;

const HeroTitle = styled(Title)`
  font-family: var(--font-heading) !important;
  font-size: clamp(1.5rem, 4vw, 2.25rem) !important;
  font-weight: 600 !important;
  color: var(--color-primary) !important;
  margin: 0 auto 12px !important;

  &.ant-typography {
    color: var(--color-primary) !important;
  }
`;

const HeroSub = styled(Text)`
  font-size: 1.05rem !important;
  line-height: 1.5 !important;
  color: var(--color-text-muted) !important;
  display: block;
  max-width: 480px;
  margin: 0 auto 8px !important;
`;

const ContentCard = styled.div`
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  border: 1px solid rgba(102, 158, 113, 0.15);
  background: #fff;
  padding: 28px;
  max-width: 800px;
  margin: 0 auto;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px;
  }
`;

const SectionTitle = styled(Title)`
  color: var(--color-primary) !important;
  font-size: 1.25rem !important;
  margin-top: 0 !important;
  margin-bottom: 12px !important;
  font-weight: 600 !important;
`;

const SectionBlock = styled.section`
  margin-bottom: 32px;
  &:last-of-type {
    margin-bottom: 0;
  }
`;

const lastUpdated = new Date().toLocaleDateString('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const infoWeCollect = [
  'Name',
  'Mobile number',
  'Email address',
  'Address',
  'Booking details',
  'Payment information',
];

const howWeUse = [
  'To process bookings',
  'To improve services',
  'To communicate updates',
  'To provide customer support',
  'For legal compliance',
];

const userRights = [
  'Update profile information',
  'Request data deletion',
  'Contact support for queries',
];

const PrivacyPage = () => (
  <>
    <HeroSection>
      <HeroTitle level={1}>Privacy Policy</HeroTitle>
      <HeroSub>Your privacy is important to us.</HeroSub>
      <Text type="secondary" style={{ fontSize: 14 }}>
        Last updated: {lastUpdated}
      </Text>
    </HeroSection>

    <Section>
      <ContentCard>
        <SectionBlock>
          <SectionTitle level={4}>Introduction</SectionTitle>
          <Paragraph style={{ marginBottom: 0, lineHeight: 1.7, color: 'var(--color-text)' }}>
            QuickServe collects and uses personal information to provide services
            efficiently. This policy describes how we handle your data when you use our platform.
          </Paragraph>
        </SectionBlock>

        <Divider style={{ margin: '24px 0' }} />

        <SectionBlock>
          <SectionTitle level={4}>Information We Collect</SectionTitle>
          <Paragraph style={{ marginBottom: 12, lineHeight: 1.7, color: 'var(--color-text)' }}>
            We may collect:
          </Paragraph>
          <List
            size="small"
            dataSource={infoWeCollect}
            renderItem={(item) => (
              <List.Item style={{ paddingLeft: 8, border: 'none' }}>
                <Text style={{ color: 'var(--color-text)' }}>{item}</Text>
              </List.Item>
            )}
            style={{ marginBottom: 0 }}
          />
        </SectionBlock>

        <Divider style={{ margin: '24px 0' }} />

        <SectionBlock>
          <SectionTitle level={4}>How We Use Your Information</SectionTitle>
          <List
            size="small"
            dataSource={howWeUse}
            renderItem={(item) => (
              <List.Item style={{ paddingLeft: 8, border: 'none' }}>
                <Text style={{ color: 'var(--color-text)' }}>{item}</Text>
              </List.Item>
            )}
            style={{ marginBottom: 0 }}
          />
        </SectionBlock>

        <Divider style={{ margin: '24px 0' }} />

        <SectionBlock>
          <SectionTitle level={4}>Data Security</SectionTitle>
          <Paragraph style={{ marginBottom: 0, lineHeight: 1.7, color: 'var(--color-text)' }}>
            We use secure technologies and industry practices to protect your data. Access to
            personal information is restricted and we take reasonable measures to prevent
            unauthorised access, loss, or misuse.
          </Paragraph>
        </SectionBlock>

        <Divider style={{ margin: '24px 0' }} />

        <SectionBlock>
          <SectionTitle level={4}>Sharing of Information</SectionTitle>
          <Paragraph style={{ marginBottom: 0, lineHeight: 1.7, color: 'var(--color-text)' }}>
            We do not sell personal data. We may share data with service providers only for
            completing bookings and delivering the services you request. Such sharing is limited
            and subject to confidentiality and data protection obligations.
          </Paragraph>
        </SectionBlock>

        <Divider style={{ margin: '24px 0' }} />

        <SectionBlock>
          <SectionTitle level={4}>User Rights</SectionTitle>
          <Paragraph style={{ marginBottom: 12, lineHeight: 1.7, color: 'var(--color-text)' }}>
            Users can:
          </Paragraph>
          <List
            size="small"
            dataSource={userRights}
            renderItem={(item) => (
              <List.Item style={{ paddingLeft: 8, border: 'none' }}>
                <Text style={{ color: 'var(--color-text)' }}>{item}</Text>
              </List.Item>
            )}
            style={{ marginBottom: 0 }}
          />
        </SectionBlock>

        <Divider style={{ margin: '24px 0' }} />

        <SectionBlock>
          <SectionTitle level={4}>Cookies Policy</SectionTitle>
          <Paragraph style={{ marginBottom: 0, lineHeight: 1.7, color: 'var(--color-text)' }}>
            We may use cookies and similar technologies to improve your experience, remember your
            preferences, and understand how you use our platform. You can manage cookie settings in
            your browser.
          </Paragraph>
        </SectionBlock>

        <Divider style={{ margin: '24px 0' }} />

        <SectionBlock>
          <SectionTitle level={4}>Contact Information</SectionTitle>
          <Paragraph style={{ marginBottom: 0, lineHeight: 1.7, color: 'var(--color-text)' }}>
            If you have questions about this Privacy Policy or your data, please contact us at:{' '}
            <a href="mailto:support@agrimarket.com" style={{ color: 'var(--color-primary)' }}>
              support@agrimarket.com
            </a>
          </Paragraph>
        </SectionBlock>
      </ContentCard>
    </Section>
  </>
);

export default PrivacyPage;
