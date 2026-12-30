import { createApp } from './app.js';
import { pool } from './config/database.js';
import { env } from './config/env.js';

try {
  await pool.query('SELECT 1');
} catch (err) {
  console.error('เชื่อมต่อฐานข้อมูลไม่สำเร็จ (รัน docker compose up -d แล้วหรือยัง):', err);
  process.exit(1);
}

createApp().listen(env.port, env.host, (err) => {
  if (err) throw err;
  console.log(`API พร้อมใช้งานที่ http://${env.host}:${env.port}/api`);
});
