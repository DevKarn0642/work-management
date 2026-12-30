import { http } from '@/shared/api/http.js';

export const authApi = {
  login: (credentials) => http.post('/auth/login', credentials),
  me: (signal) => http.get('/auth/me', { signal }),
};
