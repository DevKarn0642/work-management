import { ProjectOutlined } from '@ant-design/icons';
import { ProjectsPage } from './pages/ProjectsPage.jsx';

export const projectsModule = {
  nav: { to: '/projects', label: 'โปรเจค', icon: <ProjectOutlined /> },
  routes: [{ path: 'projects', element: <ProjectsPage /> }],
};
