import { Router } from 'express';
import * as controller from './user.controller.js';

export const userRoutes = Router();

userRoutes.get('/', controller.list);
userRoutes.post('/', controller.create);
userRoutes.get('/:uuid', controller.show);
userRoutes.patch('/:uuid', controller.update);
userRoutes.delete('/:uuid', controller.remove);
