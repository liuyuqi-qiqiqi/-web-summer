import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, Drawer } from 'antd';
import { MoonOutlined, SunOutlined, MenuOutlined } from '@ant-design/icons';
import { useTheme } from '../theme/ThemeContext';

const { Header } = Layout;

const navItems = [
  { key: '/', label: '首页' },
  { key: '/tool', label: '网页总结工具' },
  { key: '/about', label: '关于我' },
];

export default function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const onNavClick = ({ key }) => {
    navigate(key);
    setDrawerOpen(false);
  };

  return (
    <Header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand" style={{ textDecoration: 'none' }}>
          <img src="/assets/logo.svg" alt="SummAI" className="brand-logo" />
          <span className="brand-name">SummAI</span>
        </Link>

        <Menu
          className="nav-menu nav-menu-desktop"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={navItems}
          onClick={onNavClick}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            type="text"
            icon={isDark ? <SunOutlined /> : <MoonOutlined />}
            onClick={toggleTheme}
            aria-label="切换主题"
          />
          <Button
            className="nav-menu-mobile-btn"
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
            aria-label="打开菜单"
          />
        </div>
      </div>

      <Drawer
        title="导航"
        placement="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={280}
      >
        <Menu
          mode="vertical"
          selectedKeys={[location.pathname]}
          items={navItems}
          onClick={onNavClick}
        />
      </Drawer>
    </Header>
  );
}
