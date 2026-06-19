import { Card, List, Button, Typography, Empty, Popconfirm, message } from 'antd';
import { StarFilled, DeleteOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { saveFavorites } from '../utils/storage';

const { Text } = Typography;

export default function FavoriteLinks({ favorites, onChange, onSummarize, disabled }) {
  const removeFavorite = (url) => {
    const next = favorites.filter((f) => f.url !== url);
    onChange(next);
    saveFavorites(next);
    message.success('已取消收藏');
  };

  if (!favorites.length) {
    return (
      <Card className="apple-card" size="small" title={<><StarFilled style={{ color: '#f5a623' }} /> 收藏链接</>}>
        <Empty description="暂无收藏，总结后可收藏常用链接" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </Card>
    );
  }

  return (
    <Card className="apple-card" size="small" title={<><StarFilled style={{ color: '#f5a623' }} /> 收藏链接</>}>
      <List
        size="small"
        dataSource={favorites}
        renderItem={(item) => (
          <List.Item
            actions={[
              <Button
                key="go"
                type="link"
                size="small"
                icon={<ThunderboltOutlined />}
                disabled={disabled}
                onClick={() => onSummarize(item.url)}
              >
                总结
              </Button>,
              <Popconfirm key="del" title="取消收藏？" onConfirm={() => removeFavorite(item.url)}>
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>,
            ]}
          >
            <List.Item.Meta
              title={
                <Text ellipsis style={{ maxWidth: 200 }}>
                  {item.title || item.url}
                </Text>
              }
              description={
                <Text type="secondary" ellipsis style={{ fontSize: 12, maxWidth: 260 }}>
                  {item.url}
                </Text>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
}

export function addFavorite(favorites, item) {
  if (favorites.some((f) => f.url === item.url)) return favorites;
  const next = [{ ...item, addedAt: Date.now() }, ...favorites].slice(0, 20);
  saveFavorites(next);
  return next;
}
