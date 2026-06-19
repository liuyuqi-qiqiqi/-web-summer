import { Button } from 'antd';
import { ArrowRightOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <section className="hero-section">
      <img
        src="/assets/logo.svg"
        alt="SummAI"
        style={{ width: 72, height: 72, marginBottom: 24 }}
      />
      <h1 className="hero-title">网页内容，一键读懂</h1>
      <p className="hero-desc">
        SummAI 自动抓取网页正文，通过 DeepSeek 生成结构化中文摘要。
        极简设计，高效阅读。
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button
          type="primary"
          size="large"
          icon={<ThunderboltOutlined />}
          onClick={() => navigate('/tool')}
        >
          开始总结
        </Button>
        <Button size="large" icon={<ArrowRightOutlined />} onClick={() => navigate('/about')}>
          了解更多
        </Button>
      </div>
    </section>
  );
}
