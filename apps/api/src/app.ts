import express from 'express';
import cors from 'cors';
import { webOrigins } from './config/env.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { httpLogger } from './middleware/redactLogger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './modules/health/health.router.js';
import { casesRouter } from './modules/cases/cases.router.js';
import { evidenceRouter } from './modules/evidence/evidence.router.js';

export function createApp() {
  const app = express();

  app.use(requestIdMiddleware);
  app.use(httpLogger);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || webOrigins.includes(origin) || webOrigins.includes('*')) {
          callback(null, true);
        } else {
          callback(new Error(`Origin ${origin} not allowed by CORS`));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Routes
  app.use('/api/v1', healthRouter);
  app.use('/api/v1/cases', casesRouter);
  app.use('/api/v1/evidence', evidenceRouter);

  // Global Error Handler
  app.use(errorHandler);

  return app;
}
