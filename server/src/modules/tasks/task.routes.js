import { Router } from 'express';
import * as controller from './task.controller.js';

export const taskRoutes = Router();

taskRoutes.get('/', controller.list);
taskRoutes.post('/', controller.create);
taskRoutes.get('/:id', controller.show);
taskRoutes.patch('/:id', controller.update);
taskRoutes.delete('/:id', controller.remove);
