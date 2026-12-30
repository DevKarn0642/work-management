import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { call as request, pool } from './helpers.js';

const { userService } = await import('../src/modules/users/index.js');
const { signToken } = await import('../src/modules/auth/auth.token.js');

const user = await userService.create({
  email: 'user@example.com', name: 'User', role: 'user', password: 'correct horse',
});
const token = signToken({ uuid: user.uuid, tokenVersion: 0 });
const call = (method, path, body) => request(method, path, body, token);

beforeEach(() => pool.query('DELETE FROM tasks'));

test('tasks require login', async () => {
  assert.equal((await request('GET', '/tasks')).status, 401);
  assert.equal((await request('POST', '/tasks', { title: 'A' })).status, 401);
});

test('creates a task with defaults and reads it back', async () => {
  const created = await call('POST', '/tasks', { title: '  เขียนรายงาน ' });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.title, 'เขียนรายงาน');
  assert.equal(created.body.data.status, 'todo');
  assert.equal(created.body.data.dueDate, null);

  const found = await call('GET', `/tasks/${created.body.data.id}`);
  assert.deepEqual(found.body.data, created.body.data);
});

test('filters by status and rejects an unknown status', async () => {
  await call('POST', '/tasks', { title: 'A' });
  await call('POST', '/tasks', { title: 'B', status: 'done' });
  const done = await call('GET', '/tasks?status=done');
  assert.deepEqual(done.body.data.map((t) => t.title), ['B']);
  assert.equal((await call('GET', '/tasks')).body.data.length, 2);
  assert.equal((await call('GET', '/tasks?status=nope')).status, 400);
});

test('sorts by nearest due date, undated last', async () => {
  await call('POST', '/tasks', { title: 'none' });
  await call('POST', '/tasks', { title: 'late', dueDate: '2027-02-01' });
  await call('POST', '/tasks', { title: 'soon', dueDate: '2027-01-01' });
  const { body } = await call('GET', '/tasks');
  assert.deepEqual(body.data.map((t) => t.title), ['soon', 'late', 'none']);
});

test('PATCH changes only the fields sent', async () => {
  const { body } = await call('POST', '/tasks', {
    title: 'A', description: 'd', assignee: 'x', dueDate: '2027-01-15',
  });
  const res = await call('PATCH', `/tasks/${body.data.id}`, { status: 'in_progress' });
  assert.equal(res.status, 200);
  const { updatedAt, ...rest } = res.body.data;
  const { updatedAt: _, ...before } = body.data;
  assert.deepEqual(rest, { ...before, status: 'in_progress' });
});

test('dueDate can be cleared', async () => {
  const { body } = await call('POST', '/tasks', { title: 'A', dueDate: '2027-01-15' });
  const res = await call('PATCH', `/tasks/${body.data.id}`, { dueDate: null });
  assert.equal(res.body.data.dueDate, null);
});

test('rejects invalid input with field messages', async () => {
  for (const [input, field] of [
    [{}, 'title'],
    [{ title: '   ' }, 'title'],
    [{ title: 'A', status: 'nope' }, 'status'],
    [{ title: 'A', dueDate: '2026-02-30' }, 'dueDate'],
    [{ title: 'A', assignee: 5 }, 'assignee'],
    [{ title: 'A\u0000B' }, 'title'],
    [{ title: 'A', dueDate: '0000-01-01' }, 'dueDate'],
  ]) {
    const res = await call('POST', '/tasks', input);
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields[field], `expected an error for ${field}`);
  }
  assert.equal((await call('POST', '/tasks', '{bad')).status, 400);
  assert.equal((await call('POST', '/tasks', [])).status, 400);
});

test('deletes a task, then 404', async () => {
  const { body } = await call('POST', '/tasks', { title: 'A' });
  const path = `/tasks/${body.data.id}`;
  assert.equal((await call('DELETE', path)).status, 204);
  assert.equal((await call('GET', path)).status, 404);
  assert.equal((await call('PATCH', path, { title: 'B' })).status, 404);
  assert.equal((await call('DELETE', path)).status, 404);
});

test('bad id is 400 and unknown route is 404', async () => {
  assert.equal((await call('GET', '/tasks/abc')).status, 400);
  assert.equal((await call('GET', '/tasks/99999999999')).status, 400);
  assert.equal((await call('GET', '/nothing')).status, 404);
});
