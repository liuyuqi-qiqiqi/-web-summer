import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Card,
  Input,
  Button,
  Space,
  Typography,
  Tag,
  message,
  Flex,
  Spin,
  Select,
  Tooltip,
  Popconfirm,
} from 'antd';
import {
  LinkOutlined,
  ThunderboltOutlined,
  CopyOutlined,
  DeleteOutlined,
  SendOutlined,
  DownloadOutlined,
  StarOutlined,
  StarFilled,
  FileTextOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { apiPost, isValidUrl } from '../api';
import { exportSummary } from '../utils/export';
import {
  STORAGE_KEYS,
  loadJSON,
  saveJSON,
  loadFavorites,
  loadSummaryStyle,
  saveSummaryStyle,
} from '../utils/storage';
import { SUMMARY_STYLES, getUrlValidation, createMessageId } from '../utils/helpers';
import ManualPasteModal from './ManualPasteModal';
import FavoriteLinks, { addFavorite } from './FavoriteLinks';

const { Text, Title, Paragraph, Link } = Typography;
const { TextArea } = Input;

function loadPersistedMessages() {
  const saved = loadJSON(STORAGE_KEYS.messages, []);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter((m) => !m.loading)
    .map((m) => ({ ...m, id: m.id || createMessageId() }));
}

export default function SummarizeTool() {
  const [messages, setMessages] = useState(loadPersistedMessages);
  const [urlInput, setUrlInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [summaryStyle, setSummaryStyle] = useState(loadSummaryStyle);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteContext, setPasteContext] = useState({ url: '', title: '' });
  const chatEndRef = useRef(null);

  const urlValidation = getUrlValidation(urlInput);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.messages, messages.filter((m) => !m.loading));
  }, [messages]);

  useEffect(() => {
    saveSummaryStyle(summaryStyle);
  }, [summaryStyle]);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const deleteMessage = (id) => {
    if (isLoading) return;
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const runSummarizeRequest = async (payload, userMsg) => {
    const userId = createMessageId();
    const loadingId = createMessageId();
    const baseMessages = [...messages, { role: 'user', content: userMsg, type: 'summary', id: userId }];
    setMessages([
      ...baseMessages,
      { role: 'assistant', content: '正在生成摘要…', type: 'summary', loading: true, id: loadingId },
    ]);
    setIsLoading(true);

    try {
      const data = await apiPost('/api/summarize', {
        ...payload,
        style: summaryStyle,
        messages: baseMessages,
      });

      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== loadingId);
        return [
          ...filtered,
          { role: 'assistant', content: data.summary, type: 'summary', id: createMessageId() },
        ];
      });
      setSummaryData(data);
      message.success(data.segmented ? '长文已分段摘要完成' : '摘要生成完成');
      return data;
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== loadingId && m.id !== userId));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const summarizeUrl = async (rawUrl) => {
    const url = rawUrl.trim();
    if (!url || isLoading) return;

    if (!isValidUrl(url)) {
      message.error('URL 格式错误，请输入以 http:// 或 https:// 开头的有效链接');
      return;
    }

    try {
      await runSummarizeRequest({ url }, '【网页总结】' + url);
    } catch (err) {
      if (['FETCH_TIMEOUT', 'FETCH_FAILED', 'EXTRACT_FAILED'].includes(err.code)) {
        setPasteContext({ url, title: '' });
        setPasteOpen(true);
        message.warning('抓取失败，可手动粘贴正文继续总结');
      }
    }
  };

  const summarizePaste = async ({ title, url, content }) => {
    if (!content || content.trim().length < 20) {
      message.error('请粘贴至少 20 个字符的正文');
      return;
    }

    try {
      await runSummarizeRequest(
        { textContent: content.trim(), title: title?.trim(), url: url?.trim() || pasteContext.url || undefined },
        '【手动粘贴总结】' + (title?.trim() || url?.trim() || '正文')
      );
      setPasteOpen(false);
    } catch {
      /* toast shown by apiPost */
    }
  };

  const sendChatMessage = async (text) => {
    const content = text.trim();
    if (!content || isLoading) return;

    if (isValidUrl(content)) {
      setUrlInput(content);
      setChatInput('');
      summarizeUrl(content);
      return;
    }

    const userId = createMessageId();
    const loadingId = createMessageId();
    const newMessages = [...messages, { role: 'user', content, type: 'chat', id: userId }];
    setMessages([
      ...newMessages,
      { role: 'assistant', content: '正在思考…', type: 'chat', loading: true, id: loadingId },
    ]);
    setChatInput('');
    setIsLoading(true);

    try {
      const data = await apiPost('/api/chat', { messages: newMessages });
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== loadingId);
        return [...filtered, { role: 'assistant', content: data.reply, type: 'chat', id: createMessageId() }];
      });
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== loadingId && m.id !== userId));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    if (isLoading) return;
    setMessages([]);
    setSummaryData(null);
    saveJSON(STORAGE_KEYS.messages, []);
  };

  const handleCopy = () => {
    if (!summaryData?.summary) return;
    navigator.clipboard
      .writeText(summaryData.summary)
      .then(() => message.success('摘要已复制'))
      .catch(() => message.error('复制失败'));
  };

  const handleExport = (format) => {
    if (!summaryData) return;
    exportSummary(summaryData, format);
    message.success(format === 'md' ? 'Markdown 已导出' : '文本已导出');
  };

  const handleFavorite = () => {
    if (!summaryData?.url || summaryData.url.startsWith('manual://')) {
      message.info('手动粘贴内容暂不支持收藏');
      return;
    }
    setFavorites((prev) => addFavorite(prev, { url: summaryData.url, title: summaryData.title }));
    message.success('已加入收藏');
  };

  const isFavorited =
    summaryData?.url && favorites.some((f) => f.url === summaryData.url);

  const getRoleLabel = (msg) => {
    if (msg.type === 'summary' && msg.role === 'user') return '网页总结';
    if (msg.type === 'summary' && msg.role === 'assistant') return 'AI 摘要';
    return msg.role === 'user' ? '你' : '助手';
  };

  return (
    <Spin spinning={isLoading} tip="处理中…" size="large">
      <div className="tool-page">
        <Flex justify="space-between" align="flex-start" wrap="wrap" gap={16} style={{ marginBottom: 28 }}>
          <div>
            <Title level={2} className="section-title" style={{ marginBottom: 4 }}>
              网页总结工具
            </Title>
            <Paragraph className="section-subtitle" style={{ marginBottom: 0 }}>
              输入链接自动抓取，或使用手动粘贴兜底
            </Paragraph>
          </div>
          <Space wrap>
            <Select
              value={summaryStyle}
              onChange={setSummaryStyle}
              options={SUMMARY_STYLES.map((s) => ({ value: s.value, label: s.label }))}
              style={{ minWidth: 120 }}
              disabled={isLoading}
            />
            <Button icon={<DeleteOutlined />} onClick={handleClear} disabled={isLoading}>
              清空对话
            </Button>
          </Space>
        </Flex>

        <div className="tool-grid">
          <div className="tool-main">
            <Card className="apple-card animate-in" style={{ marginBottom: 20 }}>
              <Text className="label-sm">网页链接</Text>
              <Space.Compact style={{ width: '100%', marginTop: 8 }}>
                <Input
                  prefix={<LinkOutlined style={{ color: 'var(--apple-text-muted)' }} />}
                  placeholder="https://example.com/article"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onPressEnter={() => summarizeUrl(urlInput)}
                  disabled={isLoading}
                  size="large"
                  status={urlValidation.status || undefined}
                />
                <Button
                  type="primary"
                  icon={<ThunderboltOutlined />}
                  size="large"
                  loading={isLoading}
                  onClick={() => summarizeUrl(urlInput)}
                  disabled={urlInput.trim() && urlValidation.status === 'error'}
                >
                  开始总结
                </Button>
              </Space.Compact>
              {urlValidation.help && (
                <Text
                  type={urlValidation.status === 'error' ? 'danger' : 'secondary'}
                  style={{ fontSize: 12, marginTop: 6, display: 'block' }}
                >
                  {urlValidation.help}
                </Text>
              )}
              <Button
                type="link"
                icon={<FileTextOutlined />}
                onClick={() => {
                  setPasteContext({ url: urlInput, title: '' });
                  setPasteOpen(true);
                }}
                style={{ padding: 0, marginTop: 8, fontSize: 13 }}
              >
                抓取失败？手动粘贴正文
              </Button>
            </Card>

            {summaryData && (
              <Card
                className="apple-card animate-in"
                title="总结结果"
                extra={
                  <Space wrap size={4}>
                    <Tooltip title="复制">
                      <Button type="text" icon={<CopyOutlined />} onClick={handleCopy} />
                    </Tooltip>
                    <Tooltip title="导出 TXT">
                      <Button type="text" icon={<DownloadOutlined />} onClick={() => handleExport('txt')} />
                    </Tooltip>
                    <Tooltip title="导出 Markdown">
                      <Button type="text" icon={<FileTextOutlined />} onClick={() => handleExport('md')} />
                    </Tooltip>
                    {!summaryData.url?.startsWith('manual://') && (
                      <Tooltip title={isFavorited ? '已收藏' : '收藏链接'}>
                        <Button
                          type="text"
                          icon={isFavorited ? <StarFilled style={{ color: '#f5a623' }} /> : <StarOutlined />}
                          onClick={handleFavorite}
                          disabled={isFavorited}
                        />
                      </Tooltip>
                    )}
                  </Space>
                }
                style={{ marginBottom: 20 }}
              >
                <div className="summary-meta-row">
                  {summaryData.url && !summaryData.url.startsWith('manual://') ? (
                    <Link href={summaryData.url} target="_blank" rel="noopener noreferrer">
                      {summaryData.url}
                    </Link>
                  ) : (
                    <Tag>手动粘贴</Tag>
                  )}
                  <Tag>正文 {summaryData.charCount} 字</Tag>
                  {summaryData.truncated && <Tag color="warning">已截断</Tag>}
                  {summaryData.segmented && <Tag color="processing">已分段</Tag>}
                </div>
                <Title level={4} className="text-h4" style={{ marginTop: 0, marginBottom: 12 }}>
                  {summaryData.title}
                </Title>
                <Paragraph className="text-body" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {summaryData.summary}
                </Paragraph>
              </Card>
            )}

            <Card className="apple-card animate-in" title="对话记录">
              <div className="chat-messages">
                {messages.length === 0 ? (
                  <div className="empty-chat">
                    支持两种模式：
                    <br />
                    ① 上方输入网址 → 开始总结
                    <br />
                    ② 下方输入框普通问答（Ctrl+Enter 发送）
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`message-item ${msg.role} ${msg.type === 'summary' ? 'summary' : ''} ${msg.loading ? 'loading' : ''}`}
                    >
                      <Flex justify="space-between" align="center" className="message-header">
                        <div className="message-label">{getRoleLabel(msg)}</div>
                        {!msg.loading && (
                          <Popconfirm title="删除此条消息？" onConfirm={() => deleteMessage(msg.id)}>
                            <Button type="text" size="small" icon={<CloseOutlined />} className="msg-delete-btn" />
                          </Popconfirm>
                        )}
                      </Flex>
                      <div className="message-bubble">{msg.content}</div>
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="chat-input-area">
                <TextArea
                  placeholder="普通问答：输入问题（Ctrl+Enter 发送，Shift+Enter 换行）"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.ctrlKey && e.key === 'Enter') {
                      e.preventDefault();
                      sendChatMessage(chatInput);
                    }
                  }}
                  disabled={isLoading}
                  autoSize={{ minRows: 2, maxRows: 5 }}
                />
                <Flex justify="space-between" align="center" style={{ marginTop: 12 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {SUMMARY_STYLES.find((s) => s.value === summaryStyle)?.desc}
                  </Text>
                  <Button
                    type="primary"
                    icon={<SendOutlined />}
                    loading={isLoading}
                    onClick={() => sendChatMessage(chatInput)}
                  >
                    发送
                  </Button>
                </Flex>
              </div>
            </Card>
          </div>

          <aside className="tool-sidebar">
            <FavoriteLinks
              favorites={favorites}
              onChange={setFavorites}
              onSummarize={(url) => {
                setUrlInput(url);
                summarizeUrl(url);
              }}
              disabled={isLoading}
            />
          </aside>
        </div>

        <ManualPasteModal
          open={pasteOpen}
          onCancel={() => setPasteOpen(false)}
          onSubmit={summarizePaste}
          loading={isLoading}
          defaultUrl={pasteContext.url}
          defaultTitle={pasteContext.title}
        />
      </div>
    </Spin>
  );
}
