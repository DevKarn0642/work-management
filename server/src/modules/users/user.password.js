import bcrypt from 'bcrypt';

const COST = 12;
const MAX_BYTES = 72; // bcrypt ไม่ใช้ส่วนที่เกินนี้

export const isPasswordTooLong = (password) => Buffer.byteLength(password) > MAX_BYTES;

export const hashPassword = (password) => bcrypt.hash(password, COST);

export async function verifyPassword(password, hash) {
  const matches = await bcrypt.compare(password, hash);
  return matches && !isPasswordTooLong(password);
}
