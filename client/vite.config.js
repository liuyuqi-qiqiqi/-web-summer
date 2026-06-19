import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import viteCompression from 'vite-plugin-compression';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ============================================================
//  GitHub Pages 部署时修改 base 为仓库名
//  例如仓库名为 web-summer → base: '/web-summer/'
//  如果是用户主页 liuyuqi-qiqiqi.github.io → base: '/'
// ============================================================
const GITHUB_PAGES_BASE = '/web-summer/';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    viteCompression({ algorithm: 'gzip', ext: '.gz' }),
    viteCompression({ algorithm: 'brotliCompress', ext: '.br' }),
  ],
  // 生产构建使用 GitHub Pages base，开发使用 '/'
  base: mode === 'production' ? GITHUB_PAGES_BASE : '/',
  root: __dirname,
  publicDir: path.join(__dirname, 'public'),
  build: {
    outDir: path.resolve(__dirname, '../public'),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          antd: ['antd', '@ant-design/icons'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '/health': 'http://localhost:3000',
    },
  },
}));
