import { pool } from '../../config/database.js';

// due_date::text กันไม่ให้ driver แปลงเป็น Date แล้ววันที่เลื่อนตามเขตเวลา
const COLUMNS = `id, title, description, status, assignee, due_date::text AS "dueDate",
  created_at AS "createdAt", updated_at AS "updatedAt"`;

// ชื่อฟิลด์ที่แก้ไขได้ -> ชื่อคอลัมน์
const EDITABLE = {
  title: 'title',
  description: 'description',
  status: 'status',
  assignee: 'assignee',
  dueDate: 'due_date',
};

export const taskModel = {
  async findAll(status) {
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM tasks
       WHERE $1::text IS NULL OR status = $1
       ORDER BY due_date NULLS LAST, id DESC`,
      [status ?? null],
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tasks WHERE id = $1`, [id]);
    return rows[0];
  },

  async create({ title, description, status, assignee, dueDate }) {
    const { rows } = await pool.query(
      `INSERT INTO tasks (title, description, status, assignee, due_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNS}`,
      [title, description, status, assignee, dueDate],
    );
    return rows[0];
  },

  // แก้เฉพาะฟิลด์ที่ส่งมา คืน undefined ถ้าไม่พบงาน
  async update(id, changes) {
    const names = Object.keys(EDITABLE).filter((name) => changes[name] !== undefined);
    const assignments = names.map((name, i) => `${EDITABLE[name]} = $${i + 2}`);
    const { rows } = await pool.query(
      `UPDATE tasks SET ${[...assignments, 'updated_at = now()'].join(', ')}
       WHERE id = $1 RETURNING ${COLUMNS}`,
      [id, ...names.map((name) => changes[name])],
    );
    return rows[0];
  },

  async remove(id) {
    const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    return rowCount > 0;
  },
};
