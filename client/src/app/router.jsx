import { Result } from 'antd';
import { createBrowserRouter, Navigate } from 'react-router';
import { authRoutes, RequireAuth, RequireRole } from '@/modules/auth';
import { modules } from './modules.js';
import { Shell } from './Shell.jsx';

export const router = createBrowserRouter([
  ...authRoutes,
  {
    path: '/',
    element: (
      <RequireAuth>
        <Shell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to={modules[0].nav.to} replace /> },
      ...modules.flatMap(({ role, routes }) =>
        role ? [{ element: <RequireRole role={role} />, children: routes }] : routes,
      ),
      { path: '*', element: <Result status="404" title="ไม่พบหน้านี้" /> },
    ],
  },
]);
