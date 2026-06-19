import { message } from 'antd';

// ============================================================
//  环境自动判断
//  - 本地开发 (Vite dev server) → http://localhost:3000/api
//  - GitHub Pages 线上      → http://47.95.252.177:3000/api
// ============================================================
const isDev = import.meta.env.DEV;

const API_BASE = isDev
  ? 'http://localhost:3000'
  : 'http://47.95.252.177:3000';

const URL_REGEX = /^https?:\/\/.+/i;

export function isValidUrl(text) {
  if (!URL_REGEX.test(text.trim())) return false;
  try {
    new URL(text.trim());
    return true;
  } catch {
    return false;
  }
}

export async function apiPost(path, body) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = { error: '服务器响应异常' };
  }

  if (!res.ok) {
    const errMsg = data.error || '请求失败';
    message.error(errMsg);
    const err = new Error(errMsg);
    err.code = data.code;
    throw err;
  }

  return data;
}

export function getApiBase() {
  return API_BASE;
}

// 开发环境调试用（浏览器 console 可直接调用）
if (isDev) {
  console.log(`[SummAI] API 基址: ${API_BASE} (开发环境)`);
}
