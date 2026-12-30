import { TeamOutlined } from '@ant-design/icons';
import { UsersPage } from './pages/UsersPage.jsx';

export const usersModule = {
  role: 'admin',
  nav: { to: '/users', label: 'ผู้ใช้', icon: <TeamOutlined /> },
  routes: [{ path: 'users', element: <UsersPage /> }],
};
