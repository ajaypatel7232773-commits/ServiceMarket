import styled from 'styled-components';
import { Layout, Card, Row, Col, Typography } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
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

const BlogCard = styled(Card)`
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  height: 100%;
  transition: box-shadow 0.2s;
  &:hover {
    box-shadow: var(--shadow-md);
  }
  .ant-card-body {
    padding: 20px;
  }
  @media (max-width: ${BREAKPOINT_MOBILE}) {
    .ant-card-body {
      padding: 16px;
    }
  }
`;

const BlogTitle = styled(Text)`
  font-size: 1.1rem !important;
  font-weight: 600 !important;
  color: var(--color-primary) !important;
  display: block;
  margin-bottom: 8px;
  &.ant-typography {
    color: var(--color-primary) !important;
  }
`;

const BlogMeta = styled(Text)`
  font-size: 0.85rem !important;
  color: var(--color-text-muted) !important;
  display: block;
  margin-bottom: 12px;
  &.ant-typography {
    color: var(--color-text-muted) !important;
  }
`;

const BlogExcerpt = styled(Text)`
  font-size: 0.95rem !important;
  line-height: 1.6 !important;
  color: var(--color-text) !important;
  &.ant-typography {
    color: var(--color-text) !important;
  }
`;

const PLACEHOLDER_POSTS = [
  {
    id: '1',
    title: 'Welcome to the Farm Services Blog',
    date: 'Coming soon',
    excerpt: 'We will share tips, provider stories, and updates from the services platform.',
  },
  {
    id: '2',
    title: 'How to Choose the Right Service Provider',
    date: 'Coming soon',
    excerpt: 'Practical advice on selecting equipment rental, labour, or transport services for your farm.',
  },
  {
    id: '3',
    title: 'Sustainable Farming and Modern Services',
    date: 'Coming soon',
    excerpt: 'How technology and on-demand services can support sustainable farming practices.',
  },
];

const BlogPage = () => (
  <>
    <PageHero
      title="Blog"
      subtitle="Tips, stories, and updates for farmers and service providers."
    />
    <MainSection>
      <ContentSection title="Latest posts">
        <Row gutter={[24, 24]}>
          {PLACEHOLDER_POSTS.map((post) => (
            <Col xs={24} sm={24} md={8} key={post.id}>
              <BlogCard>
                <FileTextOutlined style={{ fontSize: 28, color: 'var(--color-primary)', marginBottom: 12 }} />
                <BlogTitle strong>{post.title}</BlogTitle>
                <BlogMeta type="secondary">{post.date}</BlogMeta>
                <BlogExcerpt>{post.excerpt}</BlogExcerpt>
              </BlogCard>
            </Col>
          ))}
        </Row>
      </ContentSection>
    </MainSection>
  </>
);

export default BlogPage;