import { HttpError } from '../../middlewares/http-error.js';
import { userService } from '../users/index.js';
import { readToken, signToken } from './auth.token.js';

export const authService = {
  async login({ email, password }) {
    const result = await userService.verifyCredentials(email, password);
    if (!result) throw new HttpError(401, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    const { user, tokenVersion } = result;
    return { token: signToken({ uuid: user.uuid, tokenVersion }), user };
  },

  // อ่านผู้ใช้จากฐานข้อมูลทุกครั้ง การลบผู้ใช้หรือเปลี่ยนสิทธิ์จึงมีผลทันที
  async authenticate(token) {
    const claims = token && readToken(token);
    const user = claims && (await userService.findByToken(claims.uuid, claims.tokenVersion));
    if (!user) throw new HttpError(401, 'กรุณาเข้าสู่ระบบ');
    return user;
  },
};
