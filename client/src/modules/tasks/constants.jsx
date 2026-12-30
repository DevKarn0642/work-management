import { CheckCircleOutlined, ClockCircleOutlined, SyncOutlined } from '@ant-design/icons';

export const TASK_STATUSES = [
  { value: 'todo', label: 'รอทำ', icon: <ClockCircleOutlined />, color: 'default' },
  { value: 'in_progress', label: 'กำลังทำ', icon: <SyncOutlined />, color: 'processing' },
  { value: 'done', label: 'เสร็จ', icon: <CheckCircleOutlined />, color: 'success' },
];
