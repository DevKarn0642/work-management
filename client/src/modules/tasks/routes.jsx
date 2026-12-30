import { CheckSquareOutlined } from '@ant-design/icons';
import { TasksPage } from './pages/TasksPage.jsx';

export const tasksModule = {
  nav: { to: '/tasks', label: 'งานของฉัน', icon: <CheckSquareOutlined /> },
  routes: [{ path: 'tasks', element: <TasksPage /> }],
};
