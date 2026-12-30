import { Card, Empty, Flex, Typography } from 'antd';

// ยังไม่มี API โปรเจค จึงแสดงเฉพาะหน้าว่าง
export function ProjectsPage() {
  return (
    <Flex vertical gap={16}>
      <Typography.Title level={1} style={{ margin: 0, fontSize: 24 }}>
        โปรเจค
      </Typography.Title>
      <Card>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="ยังไม่มีโปรเจค" />
      </Card>
    </Flex>
  );
}
