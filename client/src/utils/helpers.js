export const SUMMARY_STYLES = [
  { value: 'structured', label: '结构化', desc: '摘要 + 关键词 + 要点' },
  { value: 'concise', label: '精炼', desc: '300 字以内核心概括' },
  { value: 'detailed', label: '详细', desc: '全面深入，保留细节' },
  { value: 'bullet', label: '要点列表', desc: '以 bullet 条理呈现' },
];

export function getUrlValidation(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return { status: '', help: '' };
  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { status: 'error', help: '仅支持 http / https 协议' };
    }
    return { status: 'success', help: '链接格式有效' };
  } catch {
    return { status: 'error', help: '请输入有效的 URL 地址' };
  }
}

export function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
