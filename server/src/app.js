import express from 'express';
import { errorHandler, notFound } from './middlewares/error-handler.js';
import { modules } from './modules/index.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  for (const { path, guards = [], router } of modules) app.use(`/api${path}`, ...guards, router);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
