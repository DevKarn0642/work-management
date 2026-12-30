# work-management: โครงโปรเจค React + Express MVC แบบ modules

## เป้าหมาย
โครงที่รันได้จริง แยกโค้ดตามฟีเจอร์ทั้งสองฝั่ง มี module `tasks` เป็นต้นแบบให้ module ถัดไป
(สมมติฐาน: ใช้จัดการงานภายในทีม ผู้ใช้ยังไม่ได้ยืนยัน)

## ไม่รวม
ล็อกอินและสิทธิ์ผู้ใช้, การ deploy

## แนวทาง
- **เลือก: แยกตาม module** โค้ดของฟีเจอร์อยู่ที่เดียวกัน ตรงกับที่ผู้ใช้ขอ
- ไม่เลือก: แยกตามชนิดไฟล์ทั้งระบบ (`controllers/`, `models/`) แก้หนึ่งฟีเจอร์ต้องไล่หลายโฟลเดอร์

## ผู้ใช้กำหนด
React, Node/Express, MVC, modules ทั้งสองฝั่ง (React เป็น module-based)

## Client (React + Vite, JavaScript)
```
client/src/
  app/                 App, router (รวม routes จากทุก module)
  modules/tasks/       pages/ components/ hooks/ api/ routes.jsx index.js
  shared/              layout/ api/ (ตัวเรียก API กลาง)
```
กติกา: นอก module ให้ import ผ่าน `index.js` เท่านั้น, `shared` ห้าม import จาก `modules`

## Server (Express, JavaScript, PostgreSQL ผ่าน docker compose)
```
server/src/
  modules/tasks/       task.routes / controller / service / dto / model
  middlewares/  config/  app.js  server.js
```
SQL อยู่ใน model เท่านั้น View ของ MVC คือ React ผ่าน REST `/api/tasks`

## ข้อมูลงานและหน้าจอ
title (จำเป็น), description, status (`todo`/`in_progress`/`done`), assignee, dueDate
หน้าจอ: รายการ เพิ่ม แก้ไข ลบ กรองตามสถานะ

## การรัน
`client` และ `server` เป็นโปรเจคแยกกัน: `npm install` และ `npm run dev` ในแต่ละโฟลเดอร์, `npm test` ใน `server`
