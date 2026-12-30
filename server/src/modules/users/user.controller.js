import { parseUuid } from '../../shared/validation.js';
import { createUserDto, updateUserDto, userResponseDto } from './user.dto.js';
import { userService } from './user.service.js';

export async function list(req, res) {
  const users = await userService.list();
  res.json({ data: users.map(userResponseDto) });
}

export async function show(req, res) {
  const user = await userService.get(parseUuid(req.params.uuid));
  res.json({ data: userResponseDto(user) });
}

export async function create(req, res) {
  const user = await userService.create(createUserDto(req.body));
  res.status(201).json({ data: userResponseDto(user) });
}

export async function update(req, res) {
  const uuid = parseUuid(req.params.uuid);
  const user = await userService.update(uuid, updateUserDto(req.body), req.user);
  res.json({ data: userResponseDto(user) });
}

export async function remove(req, res) {
  await userService.remove(parseUuid(req.params.uuid), req.user);
  res.status(204).end();
}
