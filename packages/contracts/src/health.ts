import { z } from 'zod';

export const HealthServiceStatusSchema = z.enum([
  'connected',
  'disconnected',
  'not_configured',
  'available',
  'fallback_fixture',
]);

export const HealthDataSchema = z.object({
  status: z.enum(['ok', 'degraded', 'unhealthy']),
  version: z.string(),
  uptimeSeconds: z.number(),
  timestamp: z.string().datetime(),
  environment: z.enum(['development', 'test', 'production']),
  services: z.object({
    database: HealthServiceStatusSchema,
    storage: HealthServiceStatusSchema,
    gemini: HealthServiceStatusSchema,
  }),
});

export type HealthData = z.infer<typeof HealthDataSchema>;
