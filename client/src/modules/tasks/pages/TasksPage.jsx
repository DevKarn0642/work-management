import { useState } from 'react';
import { PlusOutlined, ReloadOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Alert, App, Button, Flex, Segmented, Typography } from 'antd';
import { useSearchParams } from 'react-router';
import { TaskFormModal } from '../components/TaskFormModal.jsx';
import { TaskTable } from '../components/TaskTable.jsx';
import { TASK_STATUSES } from '../constants.jsx';
import { useTasks } from '../hooks/useTasks.js';

const FILTERS = [
  { value: '', label: 'ทั้งหมด', icon: <UnorderedListOutlined /> },
  ...TASK_STATUSES.map(({ value, label, icon }) => ({ value, label, icon })),
];

export function TasksPage() {
  const { message } = App.useApp();
  const [params, setParams] = useSearchParams();
  const requested = params.get('status') ?? '';
  const status = FILTERS.some(({ value }) => value === requested) ? requested : '';

  const { tasks, error, reload, save, remove } = useTasks(status);
  // undefined = ปิดฟอร์ม, null = เพิ่มงาน, object = แก้ไขงาน
  const [editing, setEditing] = useState(undefined);

  const handleRemove = async (task) => {
    try {
      await remove(task.id);
    } catch (err) {
      message.error(err.message);
      reload();
    }
  };

  return (
    <Flex vertical gap={16}>
      <Flex align="center" justify="space-between">
        <Typography.Title level={1} style={{ margin: 0, fontSize: 24 }}>
          งานของฉัน
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing(null)}>
          เพิ่ม
        </Button>
      </Flex>

      <div style={{ overflowX: 'auto' }}>
        <Segmented
          aria-label="กรองตามสถานะ"
          options={FILTERS}
          value={status}
          onChange={(value) => setParams(value ? { status: value } : {})}
        />
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          title={error.message}
          action={<Button icon={<ReloadOutlined />} aria-label="ลองใหม่" onClick={reload} />}
        />
      ) : (
        <TaskTable tasks={tasks} loading={!tasks} onEdit={setEditing} onRemove={handleRemove} />
      )}

      {editing !== undefined && (
        <TaskFormModal
          task={editing}
          onSave={(values) => save(editing?.id, values)}
          onClose={() => setEditing(undefined)}
        />
      )}
    </Flex>
  );
}
