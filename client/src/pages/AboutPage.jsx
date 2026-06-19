import { Card, Typography, Row, Col, Tag, Button, Space } from 'antd';
import {
  GithubOutlined,
  MailOutlined,
  RocketOutlined,
  CodeOutlined,
  SafetyOutlined,
  CloudOutlined,
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const techStack = [
  { name: 'React 18', desc: '组件化前端' },
  { name: 'Ant Design 5', desc: '企业级 UI' },
  { name: 'Express', desc: 'Node.js 后端' },
  { name: 'Cheerio', desc: 'HTML 解析' },
  { name: 'DeepSeek API', desc: '大模型摘要' },
  { name: 'Vite', desc: '构建工具' },
];

export default function AboutPage() {
  return (
    <div className="page-container page-container-wide">
      <Title level={2} className="section-title">
        关于我
      </Title>
      <Paragraph className="section-subtitle">
        开发者 · AI 工具爱好者 · 追求极简与效率
      </Paragraph>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <Card className="apple-card animate-in about-block">
            <div className="about-block">
              <h3>个人介绍</h3>
              <p>
                你好，我是 SummAI 的开发者。专注于构建简洁、实用的 AI 工具，帮助用户从信息过载中解放出来。
                我相信好的工具应该「开箱即用、毫无打扰」——正如苹果产品所追求的那样：
                强大能力藏在极简界面之后。
              </p>
            </div>
            <div className="about-block">
              <h3>项目介绍</h3>
              <p>
                SummAI 是一款网页 AI 总结工具。输入任意文章链接，系统自动抓取 HTML、
                清洗广告与导航噪音、提取纯正文，再调用 DeepSeek 生成结构化摘要。
                抓取失败时支持手动粘贴正文兜底；超长内容自动分段处理后合并摘要。
                同时内置多轮对话，完整历史上下文贯穿每次请求。
              </p>
            </div>
            <div className="about-block" style={{ marginBottom: 0 }}>
              <h3>设计理念</h3>
              <p>
                视觉风格参考苹果官网：高留白、柔和渐变、低饱和配色、圆角卡片与细腻阴影。
                支持浅色/深色模式切换，主题偏好本地记忆。对话记录、收藏链接均持久化至
                localStorage，刷新页面不丢失。
              </p>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card className="apple-card animate-in" title={<><CodeOutlined /> 技术栈</>} style={{ marginBottom: 24 }}>
            <Space wrap size={[8, 8]}>
              {techStack.map((t) => (
                <Tag key={t.name} className="tech-tag">
                  {t.name}
                </Tag>
              ))}
            </Space>
            <Paragraph style={{ color: 'var(--apple-text-muted)', marginTop: 16, marginBottom: 0, fontSize: 14 }}>
              前端 React + Ant Design · 后端 Express + Cheerio · AI DeepSeek
              <br />
              API 密钥通过服务端 .env 配置，前端零暴露，安全中转。
            </Paragraph>
          </Card>

          <Card className="apple-card animate-in" title={<><SafetyOutlined /> 安全架构</>}>
            <Paragraph style={{ color: 'var(--apple-text-muted)', marginBottom: 12 }}>
              <CloudOutlined style={{ marginRight: 8 }} />
              DeepSeek API Key 仅存在于服务端环境变量，所有 AI 请求由后端代理转发。
            </Paragraph>
            <Paragraph style={{ color: 'var(--apple-text-muted)', marginBottom: 0 }}>
              前端不存储、不传输任何密钥，杜绝泄露风险。
            </Paragraph>
          </Card>

          <Card className="apple-card animate-in" title={<><RocketOutlined /> 开源与联系</>} style={{ marginTop: 24 }}>
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <Button
                type="primary"
                icon={<GithubOutlined />}
                href="https://github.com/liuyuqi-qiqiqi"
                target="_blank"
                block
              >
                访问 Github 仓库
              </Button>
              <Button icon={<MailOutlined />} href="mailto:liuyuqi76779906@qq.com" block>
                liuyuqi76779906@qq.com
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
