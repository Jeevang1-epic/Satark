import { Router } from 'express';
import type { Request, Response } from 'express';
import type { ApiResponseEnvelope, HealthData } from '@satark/contracts';
import { env } from '../../config/env.js';

export const healthRouter = Router();

const startTime = Date.now();

healthRouter.get('/health', (req: Request, res: Response) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  const healthData: HealthData = {
    status: 'ok',
    version: '0.1.0',
    uptimeSeconds,
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    services: {
      database: env.SUPABASE_URL ? 'connected' : 'not_configured',
      storage: env.SUPABASE_URL ? 'connected' : 'not_configured',
      gemini: env.GEMINI_API_KEY ? 'available' : 'fallback_fixture',
    },
  };

  const response: ApiResponseEnvelope<HealthData> = {
    data: healthData,
    meta: {
      requestId: typeof req.id === 'string' ? req.id : 'req_unknown',
      timestamp: new Date().toISOString(),
    },
  };

  res.status(200).json(response);
});
