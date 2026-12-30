import axios from 'axios';
import { tokenStore } from './token.js';

export class ApiError extends Error {
  constructor(message, { status, fields } = {}) {
    super(message);
    this.status = status;
    this.fields = fields ?? {};
  }
}

// ทุกคำขอคืนเฉพาะ data และโยน ApiError เมื่อผิดพลาด
export const http = axios.create({ baseURL: '/api', timeout: 15000 });

http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res.data?.data ?? null,
  (err) => {
    if (axios.isCancel(err)) throw err;
    const { response, config } = err;

    // token หมดอายุหรือถูกยกเลิก: ออกจากระบบ เว้นแต่มีการล็อกอินใหม่ไปแล้วระหว่างรอ
    const sent = config?.headers?.Authorization;
    if (response?.status === 401 && sent && sent === `Bearer ${tokenStore.get()}`) {
      tokenStore.set(null);
    }

    const error = response?.data?.error;
    throw new ApiError(
      error?.message ?? (response ? 'เซิร์ฟเวอร์ตอบกลับผิดพลาด' : 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้'),
      { status: response?.status, fields: error?.fields },
    );
  },
);
