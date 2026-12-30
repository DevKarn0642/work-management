import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { call, pool } from './helpers.js';

const { userService } = await import('../src/modules/users/index.js');

const PASSWORD = 'correct horse';
let admin;
let adminToken;

const login = (email, password = PASSWORD) => call('POST', '/auth/login', { email, password });
const tokenFor = async (email, password) => (await login(email, password)).body.data.token;
const newUser = (extra) => ({ email: 'somchai@example.com', name: 'สมชาย', password: PASSWORD, ...extra });

beforeEach(async () => {
  await pool.query('DELETE FROM users');
  admin = await userService.create({
    email: 'admin@example.com', name: 'Admin', role: 'admin', password: PASSWORD,
  });
  adminToken = await tokenFor('admin@example.com');
});

test('login returns a token and the user without secrets', async () => {
  const res = await login('  ADMIN@example.com ');
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body.data.user).sort(),
    ['createdAt', 'email', 'name', 'role', 'updatedAt', 'uuid']);
  const me = await call('GET', '/auth/me', undefined, res.body.data.token);
  assert.deepEqual(me.body.data, res.body.data.user);
});

test('wrong password and unknown email look the same', async () => {
  const wrong = await login('admin@example.com', 'wrong password');
  const unknown = await login('nobody@example.com');
  assert.equal(wrong.status, 401);
  assert.deepEqual(unknown, wrong);
  assert.equal((await call('POST', '/auth/login', { email: 'admin@example.com' })).status, 400);
});

test('missing, forged and expired tokens are 401', async () => {
  const claims = { sub: admin.uuid, ver: 0 };
  for (const token of [
    undefined,
    'garbage',
    jwt.sign(claims, 'another-secret-another-secret-another'),
    jwt.sign(claims, null, { algorithm: 'none' }),
    jwt.sign(claims, process.env.JWT_SECRET, { expiresIn: -1 }),
    jwt.sign({ ...claims, sub: String(admin.id) }, process.env.JWT_SECRET), // token รุ่นเก่าที่ใช้ id
  ]) {
    assert.equal((await call('GET', '/auth/me', undefined, token)).status, 401);
    assert.equal((await call('GET', '/users', undefined, token)).status, 401);
  }
});

test('admin can create, list, read, update and delete a user', async () => {
  const created = await call('POST', '/users', newUser({ email: ' Somchai@Example.com' }), adminToken);
  assert.equal(created.status, 201);
  const user = created.body.data;
  assert.equal(user.email, 'somchai@example.com');
  assert.equal(user.role, 'user');
  assert.deepEqual(Object.keys(user).sort(), ['createdAt', 'email', 'name', 'role', 'updatedAt', 'uuid']);
  const { rows } = await pool.query('SELECT password_hash FROM users WHERE uuid = $1', [user.uuid]);
  assert.match(rows[0].password_hash, /^\$2b\$12\$/);

  const list = await call('GET', '/users', undefined, adminToken);
  assert.deepEqual(list.body.data.map((u) => u.email), ['admin@example.com', 'somchai@example.com']);

  const path = `/users/${user.uuid}`;
  const updated = await call('PATCH', path, { name: 'ชาย' }, adminToken);
  assert.equal(updated.body.data.name, 'ชาย');
  assert.equal(updated.body.data.email, user.email);
  assert.equal((await login(user.email)).status, 200);

  assert.equal((await call('DELETE', path, undefined, adminToken)).status, 204);
  for (const method of ['GET', 'DELETE']) {
    assert.equal((await call(method, path, undefined, adminToken)).status, 404);
  }
  assert.equal((await call('PATCH', path, { name: 'x' }, adminToken)).status, 404);
});

test('uuid is generated, unique and cannot be set by the client', async () => {
  const mine = '00000000-0000-4000-8000-000000000000';
  const { body } = await call('POST', '/users', newUser({ uuid: mine }), adminToken);
  assert.match(body.data.uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(body.data.uuid, mine);
  assert.notEqual(body.data.uuid, admin.uuid);
  const patched = await call('PATCH', `/users/${body.data.uuid}`, { uuid: mine }, adminToken);
  assert.equal(patched.body.data.uuid, body.data.uuid);
});

test('numeric ids and malformed uuids are 400', async () => {
  for (const value of [admin.id, 'abc', `${admin.uuid}0`]) {
    for (const method of ['GET', 'PATCH', 'DELETE']) {
      const body = method === 'PATCH' ? { name: 'x' } : undefined;
      assert.equal((await call(method, `/users/${value}`, body, adminToken)).status, 400);
    }
  }
});

test('a normal user cannot manage users', async () => {
  const { body } = await call('POST', '/users', newUser(), adminToken);
  const token = await tokenFor(body.data.email);
  assert.equal((await call('GET', '/users', undefined, token)).status, 403);
  assert.equal((await call('PATCH', `/users/${body.data.uuid}`, { role: 'admin' }, token)).status, 403);
  assert.equal((await call('GET', '/auth/me', undefined, token)).status, 200);
});

test('duplicate email is 409 on create and update', async () => {
  const dup = await call('POST', '/users', newUser({ email: 'ADMIN@example.com' }), adminToken);
  assert.equal(dup.status, 409);
  assert.ok(dup.body.error.fields.email);
  const { body } = await call('POST', '/users', newUser(), adminToken);
  const res = await call('PATCH', `/users/${body.data.uuid}`, { email: 'admin@example.com' }, adminToken);
  assert.equal(res.status, 409);
});

test('rejects invalid input with field messages', async () => {
  for (const [extra, field] of [
    [{ email: 'nope' }, 'email'],
    [{ email: undefined }, 'email'],
    [{ name: '  ' }, 'name'],
    [{ password: 'short' }, 'password'],
    [{ password: undefined }, 'password'],
    [{ password: 12345678 }, 'password'],
    [{ password: 'a'.repeat(73) }, 'password'],
    [{ password: 'ก'.repeat(25) }, 'password'], // 75 ไบต์ เกินที่ bcrypt ใช้
    [{ role: 'root' }, 'role'],
  ]) {
    const res = await call('POST', '/users', newUser(extra), adminToken);
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields[field], `expected an error for ${field}`);
  }
});

test('a 72-byte password works and extra characters are not ignored', async () => {
  const password = 'ก'.repeat(24);
  const { body } = await call('POST', '/users', newUser({ password }), adminToken);
  assert.equal((await login(body.data.email, password)).status, 200);
  assert.equal((await login(body.data.email, `${password}x`)).status, 401);
});

test('changing a password or deleting the user revokes old tokens', async () => {
  const { body } = await call('POST', '/users', newUser(), adminToken);
  const { uuid, email } = body.data;
  const oldToken = await tokenFor(email);
  await call('PATCH', `/users/${uuid}`, { password: 'a new password' }, adminToken);
  assert.equal((await call('GET', '/auth/me', undefined, oldToken)).status, 401);
  assert.equal((await login(email)).status, 401);

  const newToken = await tokenFor(email, 'a new password');
  await call('DELETE', `/users/${uuid}`, undefined, adminToken);
  assert.equal((await call('GET', '/auth/me', undefined, newToken)).status, 401);
});

test('delete is soft: the row stays but the account is gone everywhere', async () => {
  const { body } = await call('POST', '/users', newUser(), adminToken);
  const { uuid, email } = body.data;
  const token = await tokenFor(email);
  assert.equal((await call('DELETE', `/users/${uuid}`, undefined, adminToken)).status, 204);

  const { rows } = await pool.query('SELECT email, deleted_at FROM users WHERE uuid = $1', [uuid]);
  assert.equal(rows[0].email, email);
  assert.ok(rows[0].deleted_at);

  const list = await call('GET', '/users', undefined, adminToken);
  assert.deepEqual(list.body.data.map((u) => u.uuid), [admin.uuid]);
  assert.equal((await login(email)).status, 401);

  // กู้คืนบัญชีแล้ว token เก่าต้องไม่กลับมาใช้ได้
  await pool.query('UPDATE users SET deleted_at = NULL WHERE uuid = $1', [uuid]);
  assert.equal((await call('GET', '/auth/me', undefined, token)).status, 401);
  assert.equal((await login(email)).status, 200);
});

test('email of a deleted user can be used again', async () => {
  const first = await call('POST', '/users', newUser(), adminToken);
  await call('DELETE', `/users/${first.body.data.uuid}`, undefined, adminToken);
  const second = await call('POST', '/users', newUser({ password: 'another password' }), adminToken);
  assert.equal(second.status, 201);
  assert.notEqual(second.body.data.uuid, first.body.data.uuid);
  assert.equal((await login('somchai@example.com')).status, 401);
  assert.equal((await login('somchai@example.com', 'another password')).status, 200);
  assert.equal((await call('POST', '/users', newUser(), adminToken)).status, 409);
});

test('admin cannot delete or demote themselves', async () => {
  const path = `/users/${admin.uuid}`;
  const upper = `/users/${admin.uuid.toUpperCase()}`; // UUID ตัวพิมพ์ใหญ่คือบัญชีเดียวกัน
  assert.equal((await call('DELETE', upper, undefined, adminToken)).status, 400);
  assert.equal((await call('PATCH', upper, { role: 'user' }, adminToken)).status, 400);
  assert.equal((await call('DELETE', path, undefined, adminToken)).status, 400);
  assert.equal((await call('PATCH', path, { role: 'user' }, adminToken)).status, 400);
  assert.equal((await call('PATCH', path, { name: 'หัวหน้า' }, adminToken)).status, 200);
});

// ต้องอยู่ท้ายสุด เพราะทำให้ login ถูกพักทั้งไฟล์
test('repeated failed logins are blocked', async () => {
  let status;
  for (let i = 0; i < 11 && status !== 429; i++) {
    ({ status } = await login('admin@example.com', 'wrong password'));
  }
  assert.equal(status, 429);
  assert.equal((await login('admin@example.com')).status, 429);
});
