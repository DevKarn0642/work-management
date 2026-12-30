import { HttpError } from '../../middlewares/http-error.js';
import { authService } from './auth.service.js';

export async function requireAuth(req, res, next) {
  const [, token] = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? '') ?? [];
  req.user = await authService.authenticate(token);
  next();
}

export const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) throw new HttpError(403, 'ไม่มีสิทธิ์ใช้งานส่วนนี้');
  next();
};
