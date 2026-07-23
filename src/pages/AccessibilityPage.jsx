import styled from 'styled-components';
import { Layout } from 'antd';
import PageHero from '../molecules/PageHero';
import ContentSection from '../molecules/ContentSection';

const { Content } = Layout;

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

const AccessibilityPage = () => (
  <>
    <PageHero
      title="Accessibility Statement"
      subtitle="Our commitment to making Farm Services usable for everyone."
    />
    <MainSection>
      <ContentSection title="Our Commitment">
        <ContentSection.Text>
          Farm Services is committed to ensuring our website and booking platform are accessible to
          people with disabilities. We aim to follow widely accepted guidelines so that our services
          are easy to use for all users, including those who use assistive technologies.
        </ContentSection.Text>
      </ContentSection>
      <ContentSection title="Standards We Follow">
        <ContentSection.Text>
          We strive to conform to the Web Content Accessibility Guidelines (WCAG) at Level AA where
          practicable. This includes providing sufficient colour contrast, logical heading and link
          structure, keyboard navigation support, and clear labels for forms and buttons.
        </ContentSection.Text>
      </ContentSection>
      <ContentSection title="Accessibility Features">
        <ContentSection.Text>
          Our site uses semantic HTML, descriptive link text, and consistent navigation. Forms
          include labels and error messages. We support zoom and text resizing, and we design with
          touch-friendly targets on mobile. Where we use images, we provide alternative text where
          appropriate.
        </ContentSection.Text>
      </ContentSection>
      <ContentSection title="Known Limitations">
        <ContentSection.Text>
          We are continuously improving accessibility. If you encounter any part of the site that
          is difficult to use with your assistive technology or workflow, please let us know. We will
          work to address barriers and provide alternatives where possible.
        </ContentSection.Text>
      </ContentSection>
      <ContentSection title="Feedback and Contact">
        <ContentSection.Text>
          If you have suggestions, encounter accessibility issues, or need assistance using our
          platform, please contact us via the details provided in the footer or on our contact page.
          We value your feedback and will respond as soon as we can.
        </ContentSection.Text>
      </ContentSection>
    </MainSection>
  </>
);

export default AccessibilityPage;