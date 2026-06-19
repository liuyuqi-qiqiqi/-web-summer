import { Layout, Typography, Tooltip, message, Divider } from 'antd';
import { Link } from 'react-router-dom';
import { GithubOutlined, MailOutlined, CopyOutlined, LinkOutlined } from '@ant-design/icons';

const { Footer } = Layout;
const { Text, Paragraph } = Typography;

// ============================================================
//  全局统一 Footer
//  版权 · 产品推荐 · GitHub 跳转 · 邮箱一键复制
// ============================================================
const GITHUB_URL = 'https://github.com/liuyuqi-qiqiqi';
const CONTACT_EMAIL = 'liuyuqi76779906@qq.com';

const products = [
  {
    title: 'SummAI 网页总结',
    desc: '输入链接，自动抓取正文并生成结构化 AI 摘要，支持多种风格。',
    link: '/tool',
  },
  {
    title: 'DeepSeek 对话',
    desc: '基于 DeepSeek 的智能问答，支持多轮上下文与历史持久化。',
    link: '/tool',
  },
  {
    title: '开源项目集',
    desc: '更多 AI 与 Web 工具实验项目，欢迎 Star 与贡献。',
    link: GITHUB_URL,
    external: true,
  },
];

function copyEmail() {
  navigator.clipboard
    .writeText(CONTACT_EMAIL)
    .then(() => message.success('邮箱已复制到剪贴板'))
    .catch(() => message.error('复制失败，请手动复制'));
}

export default function SiteFooter() {
  return (
    <Footer className="site-footer">
      <div className="footer-inner">
        {/* ========== 上半部分：三列布局 ========== */}
        <div className="footer-grid">
          {/* 品牌 & 版权 */}
          <div className="footer-brand">
            <Text strong className="footer-logo-text">
              SummAI
            </Text>
            <Paragraph className="footer-tagline">
              网页 AI 总结工具 · 极简 · 高效 · 安全
            </Paragraph>
            <Paragraph className="footer-copyright-text">
              © 2026 SummAI All Rights Reserved
            </Paragraph>
          </div>

          {/* 相关产品推荐 */}
          <div className="footer-products">
            <Text strong className="footer-section-title">
              相关产品
            </Text>
            <div className="footer-product-list">
              {products.map((item) => (
                <div key={item.title} className="footer-product-item">
                  {item.external ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-product-link"
                    >
                      <Text strong className="footer-product-name">
                        {item.title}
                      </Text>
                      <Paragraph className="footer-product-desc">
                        {item.desc}
                      </Paragraph>
                    </a>
                  ) : (
                    <Link to={item.link} className="footer-product-link">
                      <Text strong className="footer-product-name">
                        {item.title}
                      </Text>
                      <Paragraph className="footer-product-desc">
                        {item.desc}
                      </Paragraph>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 联系方式 */}
          <div className="footer-contact">
            <Text strong className="footer-section-title">
              联系方式
            </Text>
            <div className="footer-contact-list">
              {/* GitHub 仓库 */}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <GithubOutlined className="footer-contact-icon" />
                <span>GitHub 仓库</span>
                <LinkOutlined className="footer-external-icon" />
              </a>

              {/* 邮箱 — 点击复制 */}
              <Tooltip title="点击复制邮箱地址">
                <span className="footer-contact-link footer-email-copy" onClick={copyEmail}>
                  <MailOutlined className="footer-contact-icon" />
                  <span>{CONTACT_EMAIL}</span>
                  <CopyOutlined className="footer-copy-icon" />
                </span>
              </Tooltip>

              {/* 立即使用 */}
              <Link to="/tool" className="footer-contact-link">
                <LinkOutlined className="footer-contact-icon" />
                <span>立即使用工具</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ========== 底部简化条 ========== */}
        <Divider className="footer-divider" />
        <div className="footer-bottom-bar">
          <Text className="footer-bottom-text">
            © 2026 SummAI All Rights Reserved
          </Text>
          <Text className="footer-bottom-text footer-bottom-powered">
            Powered by DeepSeek · Hosted on GitHub Pages & Alibaba Cloud
          </Text>
        </div>
      </div>
    </Footer>
  );
}
