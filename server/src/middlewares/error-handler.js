import { HttpError } from './http-error.js';

export function notFound(req, res, next) {
  next(new HttpError(404, 'ไม่พบเส้นทางที่เรียก'));
}

// Express รู้ว่าเป็น error handler จากการมี 4 พารามิเตอร์
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  const message =
    err.type === 'entity.parse.failed'
      ? 'รูปแบบ JSON ไม่ถูกต้อง'
      : err.expose
        ? err.message
        : 'เกิดข้อผิดพลาดภายในระบบ';
  res.status(status).json({ error: { message, fields: err.fields } });
}
