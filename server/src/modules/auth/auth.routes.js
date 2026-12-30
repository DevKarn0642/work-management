import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { HttpError } from '../../middlewares/http-error.js';
import * as controller from './auth.controller.js';
import { requireAuth } from './auth.middleware.js';

// กันการเดารหัสผ่าน: ผิดได้ 10 ครั้งต่อ IP ใน 15 นาที
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new HttpError(429, 'เข้าสู่ระบบผิดหลายครั้งเกินไป กรุณาลองใหม่ภายหลัง')),
});

export const authRoutes = Router();

authRoutes.post('/login', loginLimiter, controller.login);
authRoutes.get('/me', requireAuth, controller.me);
