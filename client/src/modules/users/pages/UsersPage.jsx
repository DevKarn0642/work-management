import { useState } from 'react';
import { ReloadOutlined, UserAddOutlined } from '@ant-design/icons';
import { Alert, App, Button, Flex, Typography } from 'antd';
import { useAuth } from '@/modules/auth';
import { UserFormModal } from '../components/UserFormModal.jsx';
import { UserTable } from '../components/UserTable.jsx';
import { useUsers } from '../hooks/useUsers.js';

export function UsersPage() {
  const { message } = App.useApp();
  const { user: currentUser, setUser } = useAuth();
  const { users, error, reload, save, remove } = useUsers();
  // undefined = ปิดฟอร์ม, null = เพิ่มผู้ใช้, object = แก้ไขผู้ใช้
  const [editing, setEditing] = useState(undefined);
  const isSelf = editing?.uuid === currentUser.uuid;

  const handleSave = async (values) => {
    const saved = await save(editing?.uuid, values);
    if (isSelf) setUser(saved);
  };

  const handleRemove = async (user) => {
    try {
      await remove(user.uuid);
    } catch (err) {
      message.error(err.message);
      reload();
    }
  };

  return (
    <Flex vertical gap={16}>
      <Flex align="center" justify="space-between">
        <Typography.Title level={1} style={{ margin: 0, fontSize: 24 }}>
          ผู้ใช้
        </Typography.Title>
        <Button type="primary" icon={<UserAddOutlined />} onClick={() => setEditing(null)}>
          เพิ่ม
        </Button>
      </Flex>

      {error ? (
        <Alert
          type="error"
          showIcon
          title={error.message}
          action={<Button icon={<ReloadOutlined />} aria-label="ลองใหม่" onClick={reload} />}
        />
      ) : (
        <UserTable
          users={users}
          currentUserUuid={currentUser.uuid}
          loading={!users}
          onEdit={setEditing}
          onRemove={handleRemove}
        />
      )}

      {editing !== undefined && (
        <UserFormModal
          user={editing}
          isSelf={isSelf}
          onSave={handleSave}
          onClose={() => setEditing(undefined)}
        />
      )}
    </Flex>
  );
}
