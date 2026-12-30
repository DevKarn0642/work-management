import { parseId } from '../../shared/validation.js';
import { createTaskDto, listTasksDto, taskResponseDto, updateTaskDto } from './task.dto.js';
import { taskService } from './task.service.js';

export async function list(req, res) {
  const tasks = await taskService.list(listTasksDto(req.query));
  res.json({ data: tasks.map(taskResponseDto) });
}

export async function show(req, res) {
  const task = await taskService.get(parseId(req.params.id));
  res.json({ data: taskResponseDto(task) });
}

export async function create(req, res) {
  const task = await taskService.create(createTaskDto(req.body));
  res.status(201).json({ data: taskResponseDto(task) });
}

export async function update(req, res) {
  const task = await taskService.update(parseId(req.params.id), updateTaskDto(req.body));
  res.json({ data: taskResponseDto(task) });
}

export async function remove(req, res) {
  await taskService.remove(parseId(req.params.id));
  res.status(204).end();
}
