import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { isUuid } from '../../shared/validation.js';

const ALGORITHM = 'HS256';

export function signToken({ uuid, tokenVersion }) {
  return jwt.sign({ ver: tokenVersion }, env.jwtSecret, {
    algorithm: ALGORITHM,
    subject: uuid,
    expiresIn: '8h',
  });
}

// คืน null ถ้า token ปลอม เสีย หรือหมดอายุ
export function readToken(token) {
  try {
    const { sub, ver } = jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] });
    return isUuid(sub) ? { uuid: sub, tokenVersion: ver } : null;
  } catch {
    return null;
  }
}
