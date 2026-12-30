import { http } from '@/shared/api/http.js';

export const usersApi = {
  list: (signal) => http.get('/users', { signal }),
  create: (user) => http.post('/users', user),
  update: (uuid, changes) => http.patch(`/users/${uuid}`, changes),
  remove: (uuid) => http.delete(`/users/${uuid}`),
};
