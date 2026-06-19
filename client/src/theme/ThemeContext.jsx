import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { theme as antTheme } from 'antd';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark((v) => !v);

  const antdTheme = useMemo(
    () => ({
      algorithm: isDark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      token: {
        // 主色调
        colorPrimary: '#0071e3',
        colorPrimaryHover: '#0077ed',
        colorPrimaryActive: '#0066cc',

        // 背景
        colorBgContainer: isDark ? '#1d1d1f' : '#ffffff',
        colorBgLayout: isDark ? '#000000' : '#f5f5f7',
        colorBgElevated: isDark ? '#2a2a2d' : '#ffffff',
        colorBgSpotlight: isDark ? '#3a3a3c' : '#f0f0f2',

        // 文字
        colorText: isDark ? '#f5f5f7' : '#1d1d1f',
        colorTextSecondary: isDark ? '#a1a1a6' : '#6e6e73',
        colorTextTertiary: isDark ? '#86868b' : '#aeaeb2',
        colorTextQuaternary: isDark ? '#6e6e73' : '#c7c7cc',

        // 边框
        colorBorder: isDark ? '#3a3a3c' : '#d2d2d7',
        colorBorderSecondary: isDark ? '#2a2a2d' : '#e5e5ea',

        // 填充
        colorFill: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
        colorFillSecondary: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
        colorFillTertiary: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',

        // 全局圆角
        borderRadius: 14,
        borderRadiusLG: 18,
        borderRadiusSM: 10,
        borderRadiusXS: 8,

        // 字体
        fontFamily:
          "'Inter', 'PingFang SC', 'Hiragino Sans GB', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        fontSize: 15,
        fontSizeLG: 16,
        fontSizeSM: 13,
        lineHeight: 1.6,

        // 阴影
        boxShadow: isDark
          ? '0 4px 24px rgba(0, 0, 0, 0.35)'
          : '0 4px 24px rgba(0, 0, 0, 0.06)',
        boxShadowSecondary: isDark
          ? '0 2px 12px rgba(0, 0, 0, 0.25)'
          : '0 2px 12px rgba(0, 0, 0, 0.04)',

        // 其他
        colorLink: '#0071e3',
        colorLinkHover: '#0077ed',
        controlHeight: 40,
        controlHeightLG: 48,
        controlHeightSM: 32,
        paddingLG: 24,
        paddingMD: 20,
        paddingSM: 16,
        motionDurationSlow: '0.3s',
        motionDurationMid: '0.2s',
        motionDurationFast: '0.1s',
      },
      components: {
        Layout: {
          headerBg: isDark ? 'rgba(29, 29, 31, 0.72)' : 'rgba(255, 255, 255, 0.72)',
          bodyBg: 'transparent',
          footerBg: isDark ? '#1d1d1f' : '#f5f5f7',
        },
        Card: {
          paddingLG: 24,
          paddingMD: 20,
        },
        Button: {
          controlHeight: 40,
          controlHeightLG: 48,
          fontWeight: 500,
          borderRadius: 12,
          borderRadiusLG: 14,
        },
        Input: {
          controlHeight: 40,
          controlHeightLG: 48,
          borderRadius: 12,
          borderRadiusLG: 14,
        },
        Select: {
          controlHeight: 40,
          borderRadius: 12,
        },
        Tag: {
          borderRadiusSM: 6,
        },
        Modal: {
          borderRadiusLG: 18,
          paddingLG: 24,
        },
        Tooltip: {
          borderRadius: 8,
        },
        Popconfirm: {
          borderRadius: 12,
        },
        Menu: {
          itemBg: 'transparent',
          horizontalItemHoverBg: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)',
          horizontalItemSelectedBg: 'transparent',
          horizontalItemSelectedColor: '#0071e3',
        },
      },
    }),
    [isDark]
  );

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, antdTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
