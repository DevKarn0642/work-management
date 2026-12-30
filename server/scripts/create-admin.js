// สร้าง admin คนแรก: npm run create-admin -- <email> <ชื่อ>
import { randomBytes } from 'node:crypto';
import { pool } from '../src/config/database.js';
import { createUserDto, userService } from '../src/modules/users/index.js';

const [email, ...name] = process.argv.slice(2);
const password = randomBytes(12).toString('base64url');

try {
  const data = createUserDto({ email, name: name.join(' ') || 'Admin', password, role: 'admin' });
  const user = await userService.create(data);
  console.log(`สร้าง admin แล้ว\n  อีเมล: ${user.email}\n  รหัสผ่าน: ${password}\nรหัสผ่านนี้แสดงครั้งเดียว เก็บไว้ให้ดี`);
} catch (err) {
  const reason = err.fields ? Object.values(err.fields).join(', ')
    : err.code === '42P01' ? 'ยังไม่มีตาราง users ในฐานข้อมูล' : err.message || err.code;
  console.error(`สร้าง admin ไม่สำเร็จ: ${reason}\nวิธีใช้: npm run create-admin -- <email> <ชื่อ>`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
