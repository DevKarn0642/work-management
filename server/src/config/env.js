if (!process.env.DATABASE_URL) {
  throw new Error('ไม่พบ DATABASE_URL ให้คัดลอก server/.env.example เป็น server/.env ก่อน');
}
if ((process.env.JWT_SECRET ?? '').length < 32) {
  throw new Error('JWT_SECRET ใน server/.env ต้องยาวอย่างน้อย 32 ตัวอักษร ดูวิธีสร้างใน server/.env.example');
}

export const env = {
  port: Number(process.env.PORT ?? 3001),
  // เปิดให้เข้าถึงเฉพาะเครื่องนี้เป็นค่าเริ่มต้น
  host: process.env.HOST ?? '127.0.0.1',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
};
