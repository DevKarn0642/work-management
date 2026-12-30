import { HttpError } from '../../middlewares/http-error.js';
import { isDuplicateEmail, userModel } from './user.model.js';
import { hashPassword, verifyPassword } from './user.password.js';

// ใช้ตรวจแทนเมื่อไม่พบอีเมล ให้ใช้เวลาเท่ากัน จะได้เดาไม่ได้ว่าอีเมลไหนมีบัญชี
const dummyHash = await hashPassword('no such user');

const orNotFound = (user) => {
  if (!user) throw new HttpError(404, 'ไม่พบผู้ใช้นี้');
  return user;
};

const rejectDuplicateEmail = (err) => {
  if (isDuplicateEmail(err)) {
    throw new HttpError(409, 'อีเมลนี้ถูกใช้แล้ว', { email: 'อีเมลนี้ถูกใช้แล้ว' });
  }
  throw err;
};

async function withPasswordHash({ password, ...user }) {
  return password ? { ...user, passwordHash: await hashPassword(password) } : user;
}

export const userService = {
  list: () => userModel.findAll(),

  get: async (uuid) => orNotFound(await userModel.findByUuid(uuid)),

  async create(data) {
    return userModel.create(await withPasswordHash(data)).catch(rejectDuplicateEmail);
  },

  // actor คือผู้ที่สั่งแก้ไข
  async update(uuid, changes, actor) {
    // กันระบบเหลือ admin ศูนย์คน
    if (uuid === actor.uuid && changes.role && changes.role !== actor.role) {
      throw new HttpError(400, 'เปลี่ยนสิทธิ์ของตัวเองไม่ได้');
    }
    const user = await userModel
      .update(uuid, await withPasswordHash(changes))
      .catch(rejectDuplicateEmail);
    return orNotFound(user);
  },

  async remove(uuid, actor) {
    if (uuid === actor.uuid) throw new HttpError(400, 'ลบบัญชีของตัวเองไม่ได้');
    orNotFound(await userModel.remove(uuid));
  },

  // คืน { user, tokenVersion } หรือ null ถ้าอีเมลหรือรหัสผ่านไม่ถูกต้อง
  async verifyCredentials(email, password) {
    const credentials = await userModel.findCredentialsByEmail(email);
    const valid = await verifyPassword(password, credentials?.passwordHash ?? dummyHash);
    const user = credentials && valid && (await userModel.findByUuid(credentials.uuid));
    return user ? { user, tokenVersion: credentials.tokenVersion } : null;
  },

  findByToken: (uuid, tokenVersion) => userModel.findByToken(uuid, tokenVersion),
};
