import { after, before } from 'node:test';
import pg from 'pg';

// คัดลอกเฉพาะโครงตารางจาก public ไปไว้ใน schema ชั่วคราว ไม่แตะข้อมูลจริง และลบทิ้งเมื่อจบ
const schema = `test_${process.pid}_${Date.now()}`;
const admin = new pg.Client({ connectionString: process.env.DATABASE_URL });
await admin.connect();
const { rows: tables } = await admin.query(
  "SELECT quote_ident(tablename) AS name FROM pg_tables WHERE schemaname = 'public'",
);
if (!tables.length) {
  await admin.end();
  throw new Error('ยังไม่มีตารางในฐานข้อมูล ให้สร้างตารางก่อนรัน test');
}

const url = new URL(process.env.DATABASE_URL);
url.searchParams.set('options', `-c search_path=${schema}`);
process.env.DATABASE_URL = url.href;
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';

export const { pool } = await import('../src/config/database.js');
const { createApp } = await import('../src/app.js');

await admin.query(`CREATE SCHEMA ${schema}`);
for (const { name } of tables) {
  await admin.query(`CREATE TABLE ${schema}.${name} (LIKE public.${name} INCLUDING ALL)`);
}

// test ลบข้อมูลทั้งตาราง จึงต้องแน่ใจว่าไม่ได้ชี้ไปที่ข้อมูลจริง
const { rows } = await pool.query("SELECT current_setting('search_path') AS path");
if (rows[0].path !== schema) throw new Error('test ไม่ได้ใช้ schema ชั่วคราว หยุดเพื่อกันข้อมูลจริงหาย');

let server;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
});

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await pool.end();
  await admin.query(`DROP SCHEMA ${schema} CASCADE`);
  await admin.end();
});

export async function call(method, path, body, token) {
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: typeof body === 'string' ? body : body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
