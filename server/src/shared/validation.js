import { HttpError } from '../middlewares/http-error.js';

const MAX_ID = 2_147_483_647; // ขอบเขต INTEGER ของ PostgreSQL

export function parseId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_ID) {
    throw new HttpError(400, 'รหัสไม่ถูกต้อง');
  }
  return id;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const isUuid = (value) => typeof value === 'string' && UUID.test(value);

// คืนตัวพิมพ์เล็กเสมอ ให้เทียบกับค่าจากฐานข้อมูลได้ตรงๆ
export function parseUuid(value) {
  if (!isUuid(value)) throw new HttpError(400, 'รหัสไม่ถูกต้อง');
  return value.toLowerCase();
}

export function assertObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'ต้องส่งข้อมูลเป็น JSON object');
  }
}

export function assertNoErrors(fields) {
  if (Object.keys(fields).length) throw new HttpError(400, 'ข้อมูลไม่ถูกต้อง', fields);
}

// คืนข้อความ error หรือ undefined ถ้าถูกต้อง
export function textError(value, max) {
  if (typeof value !== 'string') return 'ต้องเป็นข้อความ';
  if (value.includes('\0')) return 'มีอักขระที่ไม่รองรับ';
  if (value.trim().length > max) return `ยาวได้ไม่เกิน ${max} ตัวอักษร`;
}
