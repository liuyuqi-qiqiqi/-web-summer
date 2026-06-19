<p align="center">
  <img src="client/public/logo.svg" alt="SummAI Logo" width="80" height="80" />
</p>

<h1 align="center">SummAI · 网页 AI 总结工具</h1>

<p align="center">
  输入链接 → 自动抓取正文 → DeepSeek 生成结构化摘要
  <br />
  极简设计 · 高效阅读 · 安全中转
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61dafb?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Ant_Design-5-0170fe?logo=antdesign" alt="Ant Design" />
  <img src="https://img.shields.io/badge/Express-4-000000?logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/DeepSeek-API-4f46e5" alt="DeepSeek" />
  <img src="https://img.shields.io/badge/Vite-6-646cff?logo=vite" alt="Vite" />
</p>

---

## 📖 目录

- [项目简介](#项目简介)
- [功能特性](#功能特性)
- [项目结构](#项目结构)
- [本地开发（Windows）](#本地开发windows)
- [后端部署（阿里云 Ubuntu）](#后端部署阿里云-ubuntu)
- [前端部署（GitHub Pages）](#前端部署github-pages)
- [外网访问全链路](#外网访问全链路)
- [部署注意事项](#部署注意事项)
- [联系方式](#联系方式)

---

## 项目简介

SummAI 是一款**网页 AI 总结工具**。输入任意文章链接，系统自动抓取 HTML、清洗广告与导航噪音、提取纯正文，再调用 DeepSeek 大模型生成结构化中文摘要。

核心亮点：
- **零配置使用**：打开网页即可使用，无需注册、无需填写 API Key
- **安全架构**：DeepSeek API Key 仅存于服务端 `.env`，前端零暴露
- **多风格摘要**：结构化 / 精炼 / 详细 / 要点列表，自由切换
- **兜底机制**：网页抓取失败时支持手动粘贴正文继续总结
- **长文分段处理**：超长内容自动分段摘要后合并

---

## 功能特性

| 功能 | 说明 |
|------|------|
| 🔗 网页抓取 | 输入 URL 自动抓取 HTML，Cheerio 清洗正文 |
| 🤖 AI 摘要 | 调用 DeepSeek API 生成 4 种风格结构化摘要 |
| 💬 多轮对话 | 内置 DeepSeek 对话，历史上下文贯穿每次请求 |
| 🌓 深色模式 | 浅色/深色一键切换，偏好 local 持久化 |
| ⭐ 收藏链接 | 常用链接收藏，localStorage 持久化 |
| 📋 复制导出 | 摘要一键复制、导出 TXT / Markdown |
| 📱 响应式 | 移动端自适应布局，手机/平板完美浏览 |
| 🔒 安全中转 | API Key 仅服务端持有，前端不传输任何密钥 |

---

## 项目结构

```
web-summer/
├── server.js                  # Express 后端（网页抓取 + API 中转）
├── .env                       # 本地密钥（Git 禁止提交）
├── .env.example               # 环境变量模板
├── package.json               # 依赖与脚本
├── .gitignore
├── README.md
│
├── client/                    # Vite + React 前端源码
│   ├── index.html
│   ├── vite.config.js         # Vite 构建配置（含 GitHub Pages base）
│   ├── public/
│   │   ├── favicon.svg
│   │   └── assets/
│   │       ├── logo.svg
│   │       └── bg-texture.svg
│   └── src/
│       ├── main.jsx           # 入口
│       ├── App.jsx            # 路由根组件
│       ├── api.js             # 接口请求封装（环境自动判断）
│       ├── components/
│       │   ├── SiteHeader.jsx      # 全局 Header
│       │   ├── SiteFooter.jsx      # 全局 Footer
│       │   ├── SummarizeTool.jsx   # 核心总结工具
│       │   ├── ManualPasteModal.jsx # 手动粘贴弹窗
│       │   └── FavoriteLinks.jsx   # 收藏链接组件
│       ├── pages/
│       │   ├── HomePage.jsx        # 首页
│       │   ├── ToolPage.jsx        # 工具页
│       │   └── AboutPage.jsx       # 关于我
│       ├── styles/
│       │   └── global.css          # 全局样式
│       ├── theme/
│       │   └── ThemeContext.jsx     # 主题上下文
│       └── utils/
│           ├── storage.js          # localStorage 封装
│           ├── export.js           # 摘要导出
│           └── helpers.js          # 工具函数
│
└── public/                    # 前端构建产物（Express 静态托管）
    ├── index.html
    ├── favicon.svg
    ├── assets/
    ├── css/
    └── js/
```

---

## 本地开发（Windows）

### 前置条件
- **Node.js 20+** — [nodejs.org](https://nodejs.org) 下载安装
- **Git** — [git-scm.com](https://git-scm.com) 下载安装
- **DeepSeek API Key** — [platform.deepseek.com](https://platform.deepseek.com) 注册获取

### 启动步骤

```bash
# 1. 克隆项目
git clone https://github.com/liuyuqi-qiqiqi/web-summer.git
cd web-summer

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env，填入你的 DeepSeek API Key：
#   DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxx

# 4. 启动开发环境（前端 :5173 + 后端 :3000 同时启动）
npm run dev
```

浏览器打开 `http://localhost:5173`，即可使用完整功能。

### 仅启动后端（调试用）
```bash
npm run dev:server    # → http://localhost:3000
```

### 仅启动前端（调试用）
```bash
npm run dev:client    # → http://localhost:5173（Vite 自动代理 /api 到 :3000）
```

---

## 后端部署（阿里云 Ubuntu）

### 环境信息
| 项目 | 值 |
|------|-----|
| 系统 | Ubuntu 24.04 |
| 公网 IP | `47.95.252.177` |
| 后端端口 | `3000` |
| 进程守护 | PM2 |

### 一键部署命令（复制整段执行）

```bash
# ============================================================
#  1. 系统更新 & 基础工具
# ============================================================
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ufw

# ============================================================
#  2. 安装 Node.js 20.x
# ============================================================
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v && npm -v   # 验证安装

# ============================================================
#  3. 安装 PM2 进程守护（全局）
# ============================================================
sudo npm install -g pm2

# ============================================================
#  4. 安装依赖 & 构建前端
# ============================================================
npm install
npm run build

# ============================================================
#  5. 配置环境变量
# ============================================================
cp .env.example .env
nano .env   # 填入真实的 DEEPSEEK_API_KEY=sk-xxxxxx
            # Ctrl+X → Y → Enter 保存

# ============================================================
#  6. 防火墙放行端口
# ============================================================
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 3000/tcp    # SummAI API
sudo ufw --force enable
sudo ufw status            # 确认规则生效

# ============================================================
#  7. PM2 启动 & 开机自启
# ============================================================
NODE_ENV=production pm2 start server.js --name "summ-api"
pm2 save                  # 保存进程列表
pm2 startup               # 生成开机自启脚本（按提示执行输出的命令）
pm2 status                # 确认服务运行中

# ============================================================
#  8. 验证服务
# ============================================================
curl http://localhost:3000/health
# 应返回：{"status":"ok"}
```

### PM2 常用管理命令
```bash
pm2 status              # 查看进程状态
pm2 logs summ-api       # 查看实时日志
pm2 restart summ-api    # 重启服务
pm2 stop summ-api       # 停止服务
pm2 delete summ-api     # 删除进程
pm2 save                # 保存当前进程列表
```

---

## 前端部署（GitHub Pages）

### 准备工作
1. 在 GitHub 创建仓库 `web-summer`
2. 将项目推送至该仓库

### 部署步骤

```bash
# 1. 确保 package.json 中 homepage 或 vite.config.js base 配置正确
#    当前 base 为 '/web-summer/'（仓库名），按实际情况修改

# 2. 安装 gh-pages（已包含在 devDependencies）
npm install

# 3. 一键构建 + 部署
npm run deploy:gh

# 等效手动步骤：
#   npm run build               → 构建前端到 public/
#   npx gh-pages -d public      → 推送 public/ 到 gh-pages 分支
```

部署完成后，在 GitHub 仓库 **Settings → Pages** 中选择 `gh-pages` 分支作为源。

访问地址：`https://liuyuqi-qiqiqi.github.io/web-summer/`

### GitHub Pages 设置截图指引
1. 进入仓库 → Settings → Pages
2. Source: **Deploy from a branch**
3. Branch: `gh-pages` → `/ (root)` → Save
4. 等待 1-2 分钟，页面自动部署

---

## 外网访问全链路

```
┌─────────────────────────────────────────────────────────────┐
│                     外网用户访问全链路                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ① 用户打开浏览器                                             │
│     https://liuyuqi-qiqiqi.github.io/web-summer/            │
│                         │                                   │
│                         ▼                                   │
│  ② GitHub Pages 返回静态页面                                  │
│     （React SPA, HTML/CSS/JS）                               │
│                         │                                   │
│                         ▼                                   │
│  ③ 前端 JS 判断环境 → 发起 API 请求                            │
│     POST http://47.95.252.177:3000/api/summarize            │
│                         │                                   │
│                         ▼                                   │
│  ④ 阿里云 Express 后端接收请求                                 │
│     ├─ CORS 校验来源（GitHub Pages 白名单）                    │
│     ├─ Cheerio 抓取目标网页正文                                │
│     ├─ 调用 DeepSeek API（密钥取自 .env）                      │
│     └─ 返回结构化 JSON 摘要结果                                │
│                         │                                   │
│                         ▼                                   │
│  ⑤ 前端渲染摘要卡片                                            │
│     用户看到结构化摘要、关键词、要点列表                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**关键要点：**
- 前端是纯静态文件，部署在 GitHub Pages CDN
- 后端是 Node.js 服务，运行在阿里云轻量服务器
- DeepSeek API Key **仅存在于服务器 `.env`**，前端代码中永远不包含密钥
- 跨域请求由服务端 CORS 中间件白名单放行

---

## 部署注意事项

| ⚠️ 事项 | 说明 |
|----------|------|
| **服务器不可关机** | 阿里云轻量服务器需保持运行，后端下线则前端无法使用 AI 功能 |
| **禁止提交 .env** | `.env` 已加入 `.gitignore`，任何情况下不要 `git add .env` |
| **防火墙端口** | 必须在阿里云安全组 + Ubuntu ufw 双重放行 3000 端口 |
| **HTTP 混合访问风险** | GitHub Pages 强制 HTTPS，后端使用 HTTP。浏览器可能对 HTTPS → HTTP 请求显示「混合内容」警告。**解决方案**：为后端配置 SSL 证书（推荐使用 nginx 反向代理 + Let's Encrypt）或使用 Cloudflare 代理 |
| **CORS 白名单** | 服务端仅放行了 `localhost:5173` 和 `*.github.io`，其他来源的跨域请求会被拒绝 |
| **DeepSeek 额度** | 确保 DeepSeek 账户余额充足，API 欠费会导致摘要生成失败 |
| **NODE_ENV** | 生产环境部署时设置 `NODE_ENV=production`，启用 CORS 严格模式 |

### 阿里云安全组配置（控制台操作）
除服务器 `ufw` 外，还需登录阿里云控制台配置安全组规则：
1. 登录 [阿里云控制台](https://ecs.console.aliyun.com) → 轻量应用服务器
2. 选择实例 → 防火墙
3. 添加规则：**端口 `3000`，协议 TCP，授权对象 `0.0.0.0/0`**

---

## 联系方式

| 渠道 | 地址 |
|------|------|
| GitHub | [liuyuqi-qiqiqi](https://github.com/liuyuqi-qiqiqi) |
| 邮箱 | [liuyuqi76779906@qq.com](mailto:liuyuqi76779906@qq.com) |
| 项目仓库 | [web-summer](https://github.com/liuyuqi-qiqiqi/web-summer) |

---

<p align="center">
  <sub>© 2026 SummAI All Rights Reserved · Built with ❤️</sub>
</p>
