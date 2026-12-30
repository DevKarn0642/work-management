import { assertNoErrors, assertObject, textError } from '../../shared/validation.js';
import { isPasswordTooLong } from './user.password.js';

const USER_ROLES = ['admin', 'user'];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (email) => email.trim().toLowerCase();

// partial: ตรวจและคืนเฉพาะฟิลด์ที่ส่งมา (ใช้กับ PATCH)
function parseUser(body, { partial }) {
  assertObject(body);
  const user = {};
  const fields = {};
  const has = (name) => body[name] !== undefined;

  if (has('email') || !partial) {
    const error = textError(body.email ?? '', 254);
    if (error) fields.email = error;
    else if (!EMAIL.test(normalizeEmail(body.email ?? ''))) fields.email = 'อีเมลไม่ถูกต้อง';
    else user.email = normalizeEmail(body.email);
  }

  if (has('name') || !partial) {
    const error = textError(body.name ?? '', 100);
    if (error) fields.name = error;
    else if (!body.name?.trim()) fields.name = 'กรุณากรอกชื่อ';
    else user.name = body.name.trim();
  }

  if (has('password') || !partial) {
    const { password } = body;
    if (typeof password !== 'string' || password.length < 8) {
      fields.password = 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร';
    } else if (isPasswordTooLong(password)) {
      fields.password = 'รหัสผ่านยาวเกินไป (อังกฤษไม่เกิน 72 ตัว ไทยไม่เกิน 24 ตัว)';
    } else user.password = password;
  }

  if (has('role') || !partial) {
    const role = body.role === undefined ? 'user' : body.role;
    if (USER_ROLES.includes(role)) user.role = role;
    else fields.role = 'สิทธิ์ไม่ถูกต้อง';
  }

  assertNoErrors(fields);
  return user;
}

export const createUserDto = (body) => parseUser(body, { partial: false });
export const updateUserDto = (body) => parseUser(body, { partial: true });

// ระบุฟิลด์ที่ส่งออกได้ชัดเจน ข้อมูลลับจะไม่หลุดแม้ model คืนมาเกิน
export const userResponseDto = (user) => ({
  uuid: user.uuid,
  email: user.email,
  name: user.name,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});
