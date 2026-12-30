import { assertNoErrors, assertObject, textError } from '../../shared/validation.js';
import { normalizeEmail, userResponseDto } from '../users/index.js';

export function loginDto(body) {
  assertObject(body);
  const { email, password } = body;
  const fields = {};
  if (textError(email, 254) || !email.trim()) fields.email = 'กรุณากรอกอีเมล';
  if (typeof password !== 'string' || !password) {
    fields.password = 'กรุณากรอกรหัสผ่าน';
  }
  assertNoErrors(fields);
  return { email: normalizeEmail(email), password };
}

export const loginResponseDto = ({ token, user }) => ({ token, user: userResponseDto(user) });
