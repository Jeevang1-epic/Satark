import { z } from 'zod';

export const ApiEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  WEB_ORIGINS: z.string().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // Optional / Future Phase Variables (deferred to later phases)
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_EVIDENCE_BUCKET: z.string().default('case-evidence'),
  SIGNED_URL_EXPIRES_IN_SECONDS: z.coerce.number().default(900),
  JWT_SECRET: z.string().min(32).optional(),
  JWT_EXPIRES_IN: z.string().default('1h'),
  BCRYPT_ROUNDS: z.coerce.number().default(12),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  ANALYSIS_MODE: z.enum(['fixture', 'live']).default('fixture'),
  MAX_IMAGE_BYTES: z.coerce.number().default(10485760),
  MAX_PDF_BYTES: z.coerce.number().default(15728640),
  MAX_AUDIO_BYTES: z.coerce.number().default(15728640),
  MAX_CASE_BYTES: z.coerce.number().default(52428800),
  MAX_FILES_PER_CASE: z.coerce.number().default(10),
});

export type ApiEnv = z.infer<typeof ApiEnvSchema>;

export const WebEnvSchema = z.object({
  VITE_API_BASE_URL: z.string().url().default('http://localhost:4000/api/v1'),
});

export type WebEnv = z.infer<typeof WebEnvSchema>;
