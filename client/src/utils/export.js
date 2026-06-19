export function exportSummary(data, format = 'txt') {
  const header = [
    `# ${data.title || '网页摘要'}`,
    `链接: ${data.url || '-'}`,
    `正文字数: ${data.charCount || 0}`,
    data.truncated ? '（正文已截断/分段处理）' : '',
    '',
    '---',
    '',
  ]
    .filter(Boolean)
    .join('\n');

  const body = data.summary || '';
  const content = format === 'md' ? `${header}\n${body}` : `${header.replace(/^# /, '')}\n${body}`;
  const ext = format === 'md' ? 'md' : 'txt';
  const filename = `summari-${Date.now()}.${ext}`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
