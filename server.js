const express = require('express');
const path = require('path');
const compression = require('compression');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');
const cheerio = require('cheerio');

// ============================================================
//  环境判断 & 密钥加载
// ============================================================
const isProduction = process.env.NODE_ENV === 'production';

dotenv.config();

const apiKey = (process.env.DEEPSEEK_API_KEY || '').trim();
if (!apiKey) {
  console.error(
    '[错误] 未找到 DEEPSEEK_API_KEY。\n' +
      '请在项目根目录创建 .env 文件并配置密钥，例如：\n' +
      '  DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxx\n' +
      '  PORT=3000'
  );
  process.exit(1);
}

const client = new OpenAI({
  apiKey,
  baseURL: 'https://api.deepseek.com',
});

const app = express();
const port = process.env.PORT || 3000;

// ============================================================
//  CORS 跨域配置
//  - 本地开发：允许 localhost:5173 (Vite dev server)
//  - 线上生产：允许 GitHub Pages 域名
// ============================================================
const ALLOWED_ORIGINS = [
  'http://localhost:5173',                         // Vite 本地开发
  'http://localhost:3000',                         // 本地静态预览
  'https://liuyuqi-qiqiqi.github.io',              // GitHub Pages
  /^https?:\/\/liuyuqi-qiqiqi\.github\.io$/,       // GitHub Pages (regex 兜底)
];

app.use(cors({
  origin(origin, callback) {
    // 无 origin 的请求（同源、Postman、curl）直接放行
    if (!origin) return callback(null, true);

    const allowed = ALLOWED_ORIGINS.some((rule) => {
      if (rule instanceof RegExp) return rule.test(origin);
      return rule === origin;
    });

    if (allowed) return callback(null, true);

    console.warn(`[CORS] 拒绝来源: ${origin}`);
    callback(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  maxAge: 86400,
}));

const FETCH_TIMEOUT_MS = 15000;
const MAX_CONTENT_CHARS = 12000;
const SEGMENT_SIZE = 8000;

const SPA_ROUTES = new Set(['/', '/tool', '/about']);

const SUMMARY_STYLE_HINTS = {
  structured: '输出格式必须严格如下（保留标题标记）：\n\n【摘要】\n（用 3-5 段话概括核心内容）\n\n【关键词】\n（5-8 个关键词，逗号分隔）\n\n【要点】\n（3-5 条 bullet，每条以 - 开头）',
  concise: '用简洁精炼的中文输出一段核心摘要，控制在 300 字以内，不要多余标题。',
  detailed: '用详细全面的中文输出深度摘要，保留重要细节与背景，分段落组织，800-1200 字。',
  bullet: '以 bullet 列表为主输出（8-12 条），每条简洁明了，可按主题分组。',
};

app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.static('public', { maxAge: '7d' }));

// ============================================================
//  安全拦截：禁止前端传递 API Key（密钥仅存服务端 .env）
// ============================================================
function rejectClientApiKey(req, res) {
  if ((req.body && req.body.apiKey) || req.headers['x-deepseek-api-key']) {
    res.status(400).json({ error: 'API Key 仅由服务端管理，请勿在前端传递', code: 'FORBIDDEN_API_KEY' });
    return true;
  }
  return false;
}

function validateUrl(raw) {
  if (!raw || typeof raw !== 'string') {
    return { ok: false, error: '请输入有效的网址' };
  }

  let parsed;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return { ok: false, error: 'URL 格式不正确，请以 http:// 或 https:// 开头' };
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { ok: false, error: '仅支持 http / https 链接' };
  }

  return { ok: true, url: parsed.href };
}

function extractMainContent(html, pageUrl) {
  const $ = cheerio.load(html);

  $(
    'script, style, noscript, iframe, svg, nav, header, footer, aside, ' +
      '.ad, .ads, .advertisement, .sidebar, .comment, .comments, ' +
      '[role="navigation"], [role="banner"], [role="complementary"], ' +
      '.social-share, .related-posts, .popup, .modal'
  ).remove();

  const title =
    $('meta[property="og:title"]').attr('content') ||
    $('title').first().text().trim() ||
    $('h1').first().text().trim() ||
    pageUrl;

  const selectors = [
    'article',
    'main',
    '[role="main"]',
    '.article-content',
    '.post-content',
    '.entry-content',
    '.article-body',
    '.content-body',
    '.content',
    '#content',
    '.main-content',
    '.main',
  ];

  let content = '';
  for (const sel of selectors) {
    const el = $(sel).first();
    const text = el.text().replace(/\s+/g, ' ').trim();
    if (text.length > 200) {
      content = text;
      break;
    }
  }

  if (!content) {
    $('body')
      .find('p, h1, h2, h3, h4, li')
      .each(function () {
        content += $(this).text().replace(/\s+/g, ' ').trim() + '\n';
      });
    content = content.replace(/\s+/g, ' ').trim();
  }

  if (!content || content.length < 50) {
    return { ok: false, error: '未能从该页面提取到有效正文，可能页面需要登录或为动态渲染' };
  }

  let truncated = false;
  if (content.length > MAX_CONTENT_CHARS) {
    truncated = true;
  }

  return {
    ok: true,
    title: title.slice(0, 200),
    content,
    charCount: content.length,
    truncated,
  };
}

async function fetchPageHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
      signal: controller.signal,
      redirect: 'follow',
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      throw new Error('目标链接不是 HTML 网页');
    }

    return await res.text();
  } catch (err) {
    if (err.name === 'AbortError') {
      const e = new Error('抓取网页超时（15秒），请稍后重试或更换链接');
      e.code = 'FETCH_TIMEOUT';
      throw e;
    }
    if (err.cause && err.cause.code === 'ENOTFOUND') {
      const e = new Error('无法访问该链接，请检查网址是否正确');
      e.code = 'FETCH_FAILED';
      throw e;
    }
    const e = new Error(`无法访问该链接：${err.message}`);
    e.code = 'FETCH_FAILED';
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeTextContent(raw) {
  return String(raw).replace(/\s+/g, ' ').trim();
}

function prepareTextPage(textContent, title, url) {
  const content = normalizeTextContent(textContent);
  if (!content || content.length < 20) {
    return { ok: false, error: '粘贴内容过短，请至少输入 20 个字符' };
  }

  let finalContent = content;
  const truncated = content.length > MAX_CONTENT_CHARS;

  return {
    ok: true,
    title: (title || '手动粘贴内容').slice(0, 200),
    url: url || 'manual://paste',
    content: finalContent,
    charCount: finalContent.length,
    truncated,
  };
}

function splitIntoChunks(text, size) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

function buildSummaryPrompt(page, style) {
  const styleKey = SUMMARY_STYLE_HINTS[style] ? style : 'structured';
  const styleHint = SUMMARY_STYLE_HINTS[styleKey];
  const truncNote = page.truncated
    ? '\n（注：正文过长，已自动截断或分段处理）'
    : '';
  const segmentNote = page.segment
    ? `\n（第 ${page.segment}/${page.totalSegments} 段）`
    : '';

  return `你是一个专业的网页内容分析助手。请根据以下正文，输出中文分析结果。

${styleHint}

网页标题：${page.title}
网页链接：${page.url}
正文字数：${page.charCount}${truncNote}${segmentNote}

正文内容：
${page.content}`;
}

function buildMergePrompt(page, segmentSummaries, style) {
  const styleKey = SUMMARY_STYLE_HINTS[style] ? style : 'structured';
  return `以下是同一份长文各段的 partial 摘要，请合并为一份完整、不重复的最终摘要。

${SUMMARY_STYLE_HINTS[styleKey]}

原文标题：${page.title}
原文链接：${page.url}
总字数：${page.charCount}
共 ${segmentSummaries.length} 段

各段摘要：
${segmentSummaries.map((s, i) => `--- 第 ${i + 1} 段 ---\n${s}`).join('\n\n')}`;
}

async function generateSummary(page, style, historyContext) {
  const systemMsg = historyContext
    ? `你是一个专业的网页内容分析助手。以下是用户之前的对话上下文，供参考：\n${historyContext}`
    : '你是一个专业的网页内容分析助手。';

  if (page.content.length <= MAX_CONTENT_CHARS) {
    return callDeepSeek([
      { role: 'system', content: systemMsg },
      { role: 'user', content: buildSummaryPrompt(page, style) },
    ]);
  }

  const chunks = splitIntoChunks(page.content, SEGMENT_SIZE);
  const segmentSummaries = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunkPage = {
      title: page.title,
      url: page.url,
      content: chunks[i],
      charCount: chunks[i].length,
      truncated: false,
      segment: i + 1,
      totalSegments: chunks.length,
    };
    const partial = await callDeepSeek([
      { role: 'system', content: systemMsg },
      { role: 'user', content: buildSummaryPrompt(chunkPage, style) },
    ]);
    segmentSummaries.push(partial);
  }

  return callDeepSeek([
    { role: 'system', content: systemMsg },
    { role: 'user', content: buildMergePrompt(page, segmentSummaries, style) },
  ]);
}

async function runSummarize(req, res, page, style, messages) {
  const historyContext = Array.isArray(messages)
    ? messages.slice(-10).map((m) => `${m.role}: ${m.content}`).join('\n')
    : '';

  const summaryStyle = SUMMARY_STYLE_HINTS[style] ? style : 'structured';
  const summary = await generateSummary(page, summaryStyle, historyContext);

  res.json({
    title: page.title,
    url: page.url,
    charCount: page.charCount,
    truncated: page.truncated || page.content.length > MAX_CONTENT_CHARS,
    segmented: page.content.length > MAX_CONTENT_CHARS,
    summary,
  });
}

function parseDeepSeekError(error) {
  const status = error.status || error.response?.status;
  const msg = error.message || '';

  if (status === 401 || msg.includes('Authentication') || msg.includes('api key')) {
    return { status: 401, error: 'DeepSeek API Key 无效，请检查 .env 配置', code: 'INVALID_API_KEY' };
  }
  if (status === 429 || msg.includes('rate limit')) {
    return { status: 429, error: '接口请求过于频繁，请稍后再试', code: 'RATE_LIMIT' };
  }
  return { status: 500, error: '调用 DeepSeek 失败，请稍后重试', code: 'API_ERROR' };
}

async function callDeepSeek(messages) {
  const response = await client.chat.completions.create({
    model: 'deepseek-chat',
    messages,
  });
  return response.choices[0].message.content;
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (rejectClientApiKey(req, res)) return;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages is required', code: 'INVALID_MESSAGES' });
    }

    const valid = messages.every(
      (m) =>
        m &&
        typeof m === 'object' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    );

    if (!valid) {
      return res.status(400).json({ error: '对话历史格式无效', code: 'INVALID_MESSAGES' });
    }

    const reply = await callDeepSeek([
      { role: 'system', content: '你是一个有帮助的中文助手。' },
      ...messages,
    ]);

    res.json({ reply });
  } catch (error) {
    console.error('Chat API error:', error);
    const parsed = parseDeepSeekError(error);
    res.status(parsed.status).json({ error: parsed.error, code: parsed.code });
  }
});

app.post('/api/summarize', async (req, res) => {
  try {
    const { url: rawUrl, messages, textContent, title, style } = req.body;

    if (rejectClientApiKey(req, res)) return;

    if (textContent && typeof textContent === 'string') {
      const pageResult = prepareTextPage(textContent, title, rawUrl || 'manual://paste');
      if (!pageResult.ok) {
        return res.status(400).json({ error: pageResult.error, code: 'INVALID_TEXT' });
      }
      return runSummarize(req, res, pageResult, style, messages);
    }

    const urlCheck = validateUrl(rawUrl);
    if (!urlCheck.ok) {
      return res.status(400).json({ error: urlCheck.error, code: 'INVALID_URL' });
    }

    const html = await fetchPageHtml(urlCheck.url);
    const extracted = extractMainContent(html, urlCheck.url);

    if (!extracted.ok) {
      return res.status(422).json({ error: extracted.error, code: 'EXTRACT_FAILED' });
    }

    const page = {
      title: extracted.title,
      url: urlCheck.url,
      content: extracted.content,
      charCount: extracted.charCount,
      truncated: extracted.truncated,
    };

    return runSummarize(req, res, page, style, messages);
  } catch (error) {
    console.error('Summarize API error:', error);

    if (error.code === 'FETCH_TIMEOUT' || error.code === 'FETCH_FAILED') {
      return res.status(502).json({ error: error.message, code: error.code });
    }

    const parsed = parseDeepSeekError(error);
    res.status(parsed.status).json({ error: parsed.error, code: parsed.code });
  }
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  if (req.path.includes('.') && !req.path.endsWith('.html')) {
    return next();
  }
  if (!SPA_ROUTES.has(req.path)) {
    return res.redirect('/');
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`[SummAI] 服务已启动 · 端口 ${port} · 环境 ${isProduction ? 'production' : 'development'}`);
  console.log(`[SummAI] API 地址: http://localhost:${port}/api`);
  if (isProduction) {
    console.log(`[SummAI] 公网接口: http://47.95.252.177:${port}/api`);
  }
});
