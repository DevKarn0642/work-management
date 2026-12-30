import { pool } from '../../config/database.js';

// ไม่รวม password_hash และ token_version; id ใช้ภายใน server เท่านั้น ภายนอกอ้างอิงด้วย uuid
const COLUMNS = `id, uuid, email, name, role, created_at AS "createdAt", updated_at AS "updatedAt"`;

// ชื่อฟิลด์ที่แก้ไขได้ -> ชื่อคอลัมน์
const EDITABLE = { email: 'email', name: 'name', role: 'role', passwordHash: 'password_hash' };

// อีเมลเป็นฟิลด์เดียวที่ซ้ำได้จากข้อมูลที่ส่งมา (ห้ามซ้ำเฉพาะในบัญชีที่ยังไม่ถูกลบ)
export const isDuplicateEmail = (err) => err.code === '23505' && err.table === 'users';

// ลบแบบ soft delete: ทุกคำสั่งต้องกรอง deleted_at IS NULL
export const userModel = {
  async findAll() {
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM users WHERE deleted_at IS NULL ORDER BY id`);
    return rows;
  },

  async findByUuid(uuid) {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM users WHERE uuid = $1 AND deleted_at IS NULL`,
      [uuid],
    );
    return rows[0];
  },

  // สองฟังก์ชันนี้ใช้ยืนยันตัวตนเท่านั้น คืนข้อมูลลับแยกจาก user ที่ส่งออกได้
  async findCredentialsByEmail(email) {
    const { rows } = await pool.query(
      `SELECT uuid, password_hash AS "passwordHash", token_version AS "tokenVersion"
       FROM users WHERE email = $1 AND deleted_at IS NULL`,
      [email],
    );
    return rows[0];
  },

  async findByToken(uuid, tokenVersion) {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM users
       WHERE uuid = $1 AND token_version = $2 AND deleted_at IS NULL`,
      [uuid, tokenVersion],
    );
    return rows[0];
  },

  async create({ email, name, role, passwordHash }) {
    const { rows } = await pool.query(
      `INSERT INTO users (email, name, role, password_hash)
       VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
      [email, name, role, passwordHash],
    );
    return rows[0];
  },

  // แก้เฉพาะฟิลด์ที่ส่งมา คืน undefined ถ้าไม่พบ เปลี่ยนรหัสผ่านแล้ว token เดิมใช้ไม่ได้ทันที
  async update(uuid, changes) {
    const names = Object.keys(EDITABLE).filter((name) => changes[name] !== undefined);
    const assignments = names.map((name, i) => `${EDITABLE[name]} = $${i + 2}`);
    if (changes.passwordHash) assignments.push('token_version = token_version + 1');
    const { rows } = await pool.query(
      `UPDATE users SET ${[...assignments, 'updated_at = now()'].join(', ')}
       WHERE uuid = $1 AND deleted_at IS NULL RETURNING ${COLUMNS}`,
      [uuid, ...names.map((name) => changes[name])],
    );
    return rows[0];
  },

  // เพิ่ม token_version เพื่อไม่ให้ token เก่ากลับมาใช้ได้หากกู้คืนบัญชี
  async remove(uuid) {
    const { rowCount } = await pool.query(
      `UPDATE users SET deleted_at = now(), updated_at = now(), token_version = token_version + 1
       WHERE uuid = $1 AND deleted_at IS NULL`,
      [uuid],
    );
    return rowCount > 0;
  },
};
