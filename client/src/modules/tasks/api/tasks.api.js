import { http } from '@/shared/api/http.js';

export const tasksApi = {
  list: (status, signal) => http.get('/tasks', { params: { status: status || undefined }, signal }),
  create: (task) => http.post('/tasks', task),
  update: (id, changes) => http.patch(`/tasks/${id}`, changes),
  remove: (id) => http.delete(`/tasks/${id}`),
};
