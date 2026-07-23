import { useState } from 'react';
import styled from 'styled-components';
import { Layout, Typography, Row, Col, Form, Input, Button, Card, message } from 'antd';
import { EnvironmentOutlined, PhoneOutlined, MailOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { submitContact } from '../services/api';

const { Content } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;

const BREAKPOINT_MOBILE = '768px';

const Section = styled.section`
  padding: 20px 24px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 20px 16px;
  }
`;

const HeroSection = styled(Section)`
  padding: 15px 24px 0px;
  text-align: center;
  background: linear-gradient(180deg, rgba(102, 158, 113, 0.12) 0%, transparent 70%);
  border-radius: 0 0 var(--radius) var(--radius);

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    padding: 15px 16px 0px;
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
  margin: 0 auto !important;
`;

const FormCard = styled(Card)`
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  border-color: rgba(102, 158, 113, 0.15);

  .ant-card-body {
    padding: 28px;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .ant-card-body {
      padding: 20px;
    }
  }
`;

const InfoCard = styled(Card)`
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  height: 100%;
  border-color: rgba(102, 158, 113, 0.15);

  .ant-card-body {
    padding: 28px;
  }

  .ant-typography {
    color: var(--color-text-muted) !important;
  }

  .contact-line {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 20px;
  }
  .contact-line:last-child {
    margin-bottom: 0;
  }
  .contact-line .anticon {
    color: var(--color-primary);
    font-size: 20px;
    margin-top: 2px;
    flex-shrink: 0;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .ant-card-body {
      padding: 20px;
    }
    margin-top: 24px;
  }
`;

const SubmitBtn = styled(Button)`
  background: var(--color-primary) !important;
  border-color: var(--color-primary) !important;
  color: var(--color-white) !important;
  font-weight: 600 !important;
  height: 44px;
  padding: 0 28px;

  &:hover {
    background: var(--color-primary-light) !important;
    border-color: var(--color-primary-light) !important;
    color: var(--color-white) !important;
  }
`;

const MapWrapper = styled.div`
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 1px solid rgba(102, 158, 113, 0.15);
  background: #fff;

  iframe {
    display: block;
    width: 100%;
    height: 360px;
    border: 0;
  }

  @media (max-width: ${BREAKPOINT_MOBILE}) {
    iframe {
      height: 280px;
    }
  }
`;

const SURAT_MAP_EMBED =
  'https://www.openstreetmap.org/export/embed.html?bbox=72.81%2C21.14%2C72.84%2C21.17&layer=mapnik&marker=21.156394%2C72.824619';

const ContactPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await submitContact({
        fullName: values.fullName,
        mobile: values.mobile,
        email: values.email,
        subject: values.subject,
        message: values.message,
      });
      message.success('Thank you! We have received your message and will get back to you soon.');
      form.resetFields();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Something went wrong. Please try again.';
      message.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <HeroSection>
        <HeroTitle level={1}>Contact Us</HeroTitle>
        <HeroSub>We are here to support farmers and partners across India.</HeroSub>
      </HeroSection>

      <Section>
        <Row gutter={[10, 10]}>
          <Col xs={24} lg={14}>
            <FormCard title="Send us a message">
              <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                requiredMark={true}
              >
                <Form.Item
                  name="fullName"
                  label="Full Name"
                  rules={[{ required: true, message: 'Please enter your full name' }]}
                >
                  <Input placeholder="Your name" size="large" />
                </Form.Item>
                <Form.Item
                  name="mobile"
                  label="Mobile Number"
                  rules={[
                    { required: true, message: 'Please enter your mobile number' },
                    { pattern: /^[0-9]{10}$/, message: 'Please enter a valid 10-digit number' },
                  ]}
                >
                  <Input placeholder="10-digit mobile number" size="large" maxLength={10} />
                </Form.Item>
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Please enter your email' },
                    { type: 'email', message: 'Please enter a valid email address' },
                  ]}
                >
                  <Input placeholder="your@email.com" size="large" type="email" />
                </Form.Item>
                <Form.Item name="subject" label="Subject (optional)">
                  <Input placeholder="Subject of your message" size="large" />
                </Form.Item>
                <Form.Item
                  name="message"
                  label="Message"
                  rules={[{ required: true, message: 'Please enter your message' }]}
                >
                  <TextArea
                    placeholder="How can we help?"
                    rows={5}
                    size="large"
                    showCount
                    maxLength={500}
                  />
                </Form.Item>
                <Form.Item>
                  <SubmitBtn type="primary" htmlType="submit" loading={loading}>
                    Submit
                  </SubmitBtn>
                </Form.Item>
              </Form>
            </FormCard>
          </Col>
          <Col xs={24} lg={10}>
            <InfoCard title="Contact Information">
              <div className="contact-line">
                <EnvironmentOutlined />
                <div>
                  <Text strong style={{ display: 'block', marginBottom: 4 }}>Office Address</Text>
                  <Text>Surat, Gujarat, India</Text>
                </div>
              </div>
              <div className="contact-line">
                <PhoneOutlined />
                <div>
                  <Text strong style={{ display: 'block', marginBottom: 4 }}>Phone</Text>
                  <Text>
                    <a
                      href="tel:+919106919279"
                      style={{ color: 'inherit', textDecoration: 'none' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.textDecoration = 'underline';
                        e.currentTarget.style.color = 'var(--color-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.textDecoration = 'none';
                        e.currentTarget.style.color = 'inherit';
                      }}
                    >
                      +91 9106919279
                    </a>
                  </Text>
                </div>
              </div>
              <div className="contact-line">
                <MailOutlined />
                <div>
                  <Text strong style={{ display: 'block', marginBottom: 4 }}>Email</Text>
                  <Text>
                    <a
                      href="mailto:support@agrimarket.com"
                      style={{ color: 'inherit', textDecoration: 'none' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.textDecoration = 'underline';
                        e.currentTarget.style.color = 'var(--color-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.textDecoration = 'none';
                        e.currentTarget.style.color = 'inherit';
                      }}
                    >
                      support@agrimarket.com
                    </a>
                  </Text>
                </div>
              </div>
              <div className="contact-line">
                <ClockCircleOutlined />
                <div>
                  <Text strong style={{ display: 'block', marginBottom: 4 }}>Working Hours</Text>
                  <Text>Mon–Sat, 9:00 AM – 6:00 PM</Text>
                </div>
              </div>
            </InfoCard>
          </Col>
        </Row>
      </Section>

      <Section>
        <MapWrapper>
          <iframe
            src={SURAT_MAP_EMBED}
            title="Surat, Gujarat - Location Map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </MapWrapper>
        <Text type="secondary" style={{ display: 'block', marginTop: 12, textAlign: 'center', fontSize: 14 }}>
          Surat, Gujarat, India
        </Text>
      </Section>
    </>
  );
};

export default ContactPage;