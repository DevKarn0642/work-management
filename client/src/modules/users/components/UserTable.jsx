import { CalendarOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Grid, Popconfirm, Space, Table, Tag, Tooltip, Typography } from 'antd';
import { formatDate } from '@/shared/date.js';
import { USER_ROLES } from '../constants.jsx';

const roleByValue = Object.fromEntries(USER_ROLES.map((role) => [role.value, role]));

function RoleIcon({ value }) {
  const { label, icon, color } = roleByValue[value];
  return (
    <Tooltip title={label}>
      <Tag color={color} icon={icon} role="img" aria-label={label} style={{ margin: 0 }} />
    </Tooltip>
  );
}

export function UserTable({ users, currentUserUuid, loading, onEdit, onRemove }) {
  const isMobile = Grid.useBreakpoint().md === false;

  const columns = [
    { dataIndex: 'role', width: 56, render: (value) => <RoleIcon value={value} /> },
    {
      title: 'ผู้ใช้',
      dataIndex: 'name',
      render: (name, { email }) => (
        <>
          <Typography.Text strong ellipsis style={{ display: 'block' }}>{name}</Typography.Text>
          <Typography.Text type="secondary" ellipsis={{ tooltip: email }} style={{ display: 'block' }}>
            {email}
          </Typography.Text>
        </>
      ),
    },
    {
      title: <CalendarOutlined aria-label="วันที่สร้าง" title="วันที่สร้าง" />,
      dataIndex: 'createdAt',
      hidden: isMobile,
      width: 130,
      render: formatDate,
    },
    {
      key: 'actions',
      width: 96,
      align: 'end',
      render: (_, user) => (
        <Space size={0}>
          <Tooltip title="แก้ไข">
            <Button type="text" icon={<EditOutlined />} aria-label={`แก้ไข ${user.name}`} onClick={() => onEdit(user)} />
          </Tooltip>
          <Popconfirm
            title="ลบผู้ใช้นี้"
            okText="ลบ"
            okButtonProps={{ danger: true }}
            disabled={user.uuid === currentUserUuid}
            onConfirm={() => onRemove(user)}
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={`ลบ ${user.name}`}
              disabled={user.uuid === currentUserUuid}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Table
      rowKey="uuid"
      columns={columns}
      dataSource={users ?? []}
      loading={loading}
      pagination={{ hideOnSinglePage: true, pageSize: 20, showSizeChanger: false }}
      tableLayout="fixed"
    />
  );
}
