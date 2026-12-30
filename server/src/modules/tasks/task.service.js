import { HttpError } from '../../middlewares/http-error.js';
import { taskModel } from './task.model.js';

const orNotFound = (task) => {
  if (!task) throw new HttpError(404, 'ไม่พบงานนี้');
  return task;
};

export const taskService = {
  list: ({ status }) => taskModel.findAll(status),

  get: async (id) => orNotFound(await taskModel.findById(id)),

  create: (data) => taskModel.create(data),

  update: async (id, changes) => orNotFound(await taskModel.update(id, changes)),

  async remove(id) {
    orNotFound(await taskModel.remove(id));
  },
};
