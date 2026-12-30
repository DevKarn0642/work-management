import { userResponseDto } from '../users/index.js';
import { loginDto, loginResponseDto } from './auth.dto.js';
import { authService } from './auth.service.js';

export async function login(req, res) {
  const session = await authService.login(loginDto(req.body));
  res.json({ data: loginResponseDto(session) });
}

export function me(req, res) {
  res.json({ data: userResponseDto(req.user) });
}
