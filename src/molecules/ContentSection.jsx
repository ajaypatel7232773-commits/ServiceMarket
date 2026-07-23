import styled from 'styled-components';
import { Layout, Typography } from 'antd';

const { Content } = Layout;
const { Title, Text } = Typography;

const BREAKPOINT_MOBILE = '768px';

const Section = styled(Content)`
  padding: 40px 24px 64px !important;
  margin: 0 auto;
  background: transparent !important;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 24px 16px 48px !important;
  }
`;

const SectionTitle = styled(Title)`
  font-family: Georgia, 'Times New Roman', serif !important;
  font-size: 1.5rem !important;
  color: var(--color-primary) !important;
  margin-bottom: 20px !important;

  &.ant-typography {
    color: var(--color-primary) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 1.25rem !important;
    margin-bottom: 16px !important;
  }
`;

const SectionText = styled(Text)`
  font-size: 1rem !important;
  line-height: 1.7 !important;
  color: var(--color-text) !important;
  display: block;
  margin-bottom: 16px;

  &.ant-typography {
    color: var(--color-text) !important;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    font-size: 0.95rem !important;
  }
`;

const ContentSection = ({ title, children, ...rest }) => (
  <Section {...rest}>
    {title && <SectionTitle level={2}>{title}</SectionTitle>}
    {children}
  </Section>
);

ContentSection.Title = SectionTitle;
ContentSection.Text = SectionText;

export default ContentSection;