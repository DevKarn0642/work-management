import { CalendarOutlined, DeleteOutlined, EditOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Empty, Grid, Popconfirm, Space, Table, Tag, Tooltip, Typography } from 'antd';
import { formatDate } from '@/shared/date.js';
import { TASK_STATUSES } from '../constants.jsx';

const statusByValue = Object.fromEntries(TASK_STATUSES.map((status) => [status.value, status]));

function StatusIcon({ value }) {
  const { label, icon, color } = statusByValue[value];
  return (
    <Tooltip title={label}>
      <Tag color={color} icon={icon} role="img" aria-label={label} style={{ margin: 0 }} />
    </Tooltip>
  );
}

export function TaskTable({ tasks, loading, onEdit, onRemove }) {
  // จอเล็กย้ายผู้รับผิดชอบและกำหนดส่งไปไว้ใต้ชื่องาน ให้ปุ่มไม่หลุดจอ
  const isMobile = Grid.useBreakpoint().md === false;
  const columns = [
    { dataIndex: 'status', width: 56, render: (value) => <StatusIcon value={value} /> },
    {
      title: 'งาน',
      dataIndex: 'title',
      render: (title, { description, assignee, dueDate }) => (
        <>
          <Typography.Text strong>{title}</Typography.Text>
          {description && (
            <Typography.Paragraph type="secondary" ellipsis={{ rows: 1, tooltip: true }} style={{ margin: 0 }}>
              {description}
            </Typography.Paragraph>
          )}
          {isMobile && (assignee || dueDate) && (
            <Space size="middle" wrap>
              {assignee && <span><UserOutlined aria-label="ผู้รับผิดชอบ" /> {assignee}</span>}
              {dueDate && <span><CalendarOutlined aria-label="กำหนดส่ง" /> {formatDate(dueDate)}</span>}
            </Space>
          )}
        </>
      ),
    },
    {
      title: <UserOutlined aria-label="ผู้รับผิดชอบ" title="ผู้รับผิดชอบ" />,
      dataIndex: 'assignee',
      hidden: isMobile,
      width: 160,
      ellipsis: true,
    },
    {
      title: <CalendarOutlined aria-label="กำหนดส่ง" title="กำหนดส่ง" />,
      dataIndex: 'dueDate',
      hidden: isMobile,
      width: 130,
      render: (value) => value && formatDate(value),
    },
    {
      key: 'actions',
      width: 96,
      align: 'end',
      render: (_, task) => (
        <Space size={0}>
          <Tooltip title="แก้ไข">
            <Button type="text" icon={<EditOutlined />} aria-label={`แก้ไข ${task.title}`} onClick={() => onEdit(task)} />
          </Tooltip>
          <Popconfirm title="ลบงานนี้" okText="ลบ" okButtonProps={{ danger: true }} onConfirm={() => onRemove(task)}>
            <Button type="text" danger icon={<DeleteOutlined />} aria-label={`ลบ ${task.title}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={tasks ?? []}
      loading={loading}
      pagination={{ hideOnSinglePage: true, pageSize: 20, showSizeChanger: false }}
      tableLayout="fixed"
      locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="ไม่มีงาน" /> }}
    />
  );
}
