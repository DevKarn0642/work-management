import { HttpError } from '../../middlewares/http-error.js';
import { assertNoErrors, assertObject, textError } from '../../shared/validation.js';

const TASK_STATUSES = ['todo', 'in_progress', 'done'];

const isRealDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  if (value.startsWith('0000')) return false; // PostgreSQL ไม่มีปี 0
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

export function listTasksDto({ status: value }) {
  if (value === undefined) return { status: undefined };
  if (!TASK_STATUSES.includes(value)) throw new HttpError(400, 'สถานะไม่ถูกต้อง');
  return { status: value };
}

// partial: ตรวจและคืนเฉพาะฟิลด์ที่ส่งมา (ใช้กับ PATCH)
function parseTask(body, { partial }) {
  assertObject(body);
  const input = partial
    ? body
    : { description: '', status: 'todo', assignee: '', dueDate: null, title: '', ...body };
  const task = {};
  const fields = {};

  const text = (name, max) => {
    if (input[name] === undefined) return;
    const error = textError(input[name], max);
    if (error) fields[name] = error;
    else task[name] = input[name].trim();
  };

  text('title', 200);
  text('description', 5000);
  text('assignee', 100);
  if (task.title === '') fields.title = 'กรุณากรอกชื่องาน';

  if (input.status !== undefined) {
    if (TASK_STATUSES.includes(input.status)) task.status = input.status;
    else fields.status = 'สถานะไม่ถูกต้อง';
  }

  if (input.dueDate !== undefined) {
    if (input.dueDate === null || input.dueDate === '') task.dueDate = null;
    else if (isRealDate(input.dueDate)) task.dueDate = input.dueDate;
    else fields.dueDate = 'วันที่ไม่ถูกต้อง';
  }

  assertNoErrors(fields);
  return task;
}

export const createTaskDto = (body) => parseTask(body, { partial: false });
export const updateTaskDto = (body) => parseTask(body, { partial: true });

export const taskResponseDto = (task) => ({
  id: task.id,
  title: task.title,
  description: task.description,
  status: task.status,
  assignee: task.assignee,
  dueDate: task.dueDate,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
});
