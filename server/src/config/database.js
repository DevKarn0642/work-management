import pg from 'pg';
import { env } from './env.js';

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  connectionTimeoutMillis: 5000,
});

// การเชื่อมต่อที่ว่างอยู่หลุด (เช่น database รีสตาร์ท) ต้องไม่ทำให้ server ล่ม
pool.on('error', (err) => console.error('การเชื่อมต่อฐานข้อมูลหลุด:', err.message));
