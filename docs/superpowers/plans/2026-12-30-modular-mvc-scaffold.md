# Modular MVC Scaffold Implementation Plan

**Goal:** โครง React + Express MVC แบบ modules ที่รันได้ พร้อม module `tasks`
**Architecture:** `client` และ `server` เป็นโปรเจค npm แยกกัน คุยกันผ่าน REST; Vite proxy `/api` ไป Express
**Tech Stack:** React, Vite, react-router, Express 5, PostgreSQL (pg), node:test
**Spec:** docs/superpowers/specs/2026-12-30-modular-mvc-scaffold-design.md

## Global Constraints
- Node >= 22.13, JavaScript ESM
- SQL อยู่ใน model เท่านั้น; นอก module import ผ่าน `index.js`; `shared` ห้าม import `modules`

## Review Focus (มี test ใน Task 1)
- title ว่างหรือมีแต่ช่องว่าง -> 400
- วันที่ไม่มีจริง (2026-02-30) -> 400
- JSON เสีย -> 400 ไม่ใช่ 500
- id ไม่มีอยู่หรือไม่ใช่ตัวเลข -> 404 / 400
- PATCH บางฟิลด์ต้องไม่ล้างฟิลด์อื่น

## Tasks
- [x] 1. Server: test `server/test/tasks.test.js` ก่อน แล้วทำ `/api/tasks` (GET ?status, GET/:id, POST, PATCH/:id, DELETE/:id) ตอบ `{data}` หรือ `{error:{message,fields}}`
- [x] 2. Client: `app/`, `modules/tasks/`, `shared/`; ตรวจด้วย `npm run build`
- [x] 3. README; ตรวจ `npm run dev` ของทั้งสองฝั่งผ่าน proxy จริง
