import { useState, useEffect } from 'react';
import { Modal, Input, Typography } from 'antd';

const { TextArea } = Input;
const { Text } = Typography;

export default function ManualPasteModal({
  open,
  onCancel,
  onSubmit,
  loading,
  defaultUrl,
  defaultTitle,
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(defaultTitle || '');
      setUrl(defaultUrl || '');
      setContent('');
    }
  }, [open, defaultUrl, defaultTitle]);

  const handleSubmit = () => {
    onSubmit({ title, url, content });
  };

  return (
    <Modal
      title="手动粘贴正文"
      open={open}
      onCancel={onCancel}
      onOk={handleSubmit}
      okText="生成摘要"
      cancelText="取消"
      confirmLoading={loading}
      width={640}
      destroyOnClose
    >
      <Text type="secondary" style={{ display: 'block', marginBottom: 16, fontSize: 13 }}>
        网页抓取失败时，可将正文手动粘贴到下方。支持 Ctrl+Enter 快捷提交。
      </Text>
      <Input
        placeholder="原文标题（可选）"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ marginBottom: 12 }}
      />
      <Input
        placeholder="原文链接（可选）"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{ marginBottom: 12 }}
      />
      <TextArea
        placeholder="在此粘贴网页正文内容…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        autoSize={{ minRows: 8, maxRows: 16 }}
        onKeyDown={(e) => {
          if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            handleSubmit();
          }
        }}
      />
    </Modal>
  );
}
