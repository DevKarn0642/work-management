import { authRoutes, requireAuth, requireRole } from './auth/index.js';
import { taskRoutes } from './tasks/index.js';
import { userRoutes } from './users/index.js';

// เพิ่ม module ใหม่ที่นี่ guards คือสิ่งที่ต้องผ่านก่อนเข้าทุกเส้นทางของ module
export const modules = [
  { path: '/auth', router: authRoutes },
  {
    path: '/users',
    guards: [requireAuth, requireRole('admin')],
    router: userRoutes,
  },
  { path: '/tasks', guards: [requireAuth], router: taskRoutes },
];
