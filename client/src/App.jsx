import { Layout } from 'antd';
import { Routes, Route, Navigate } from 'react-router-dom';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import HomePage from './pages/HomePage';
import ToolPage from './pages/ToolPage';
import AboutPage from './pages/AboutPage';

const { Content } = Layout;

export default function App() {
  return (
    <div className="app-shell">
      <img src="/assets/bg-texture.svg" alt="" className="app-bg-texture" aria-hidden="true" />
      <Layout style={{ background: 'transparent', minHeight: '100vh' }}>
        <SiteHeader />
        <Content className="app-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tool" element={<ToolPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Content>
        <SiteFooter />
      </Layout>
    </div>
  );
}
