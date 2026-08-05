import dotenv from 'dotenv';
import { ApiEnvSchema, type ApiEnv } from '@satark/contracts';

dotenv.config();

const parseResult = ApiEnvSchema.safeParse(process.env);

if (!parseResult.success) {
  console.error('Invalid environment variables:', parseResult.error.format());
  process.exit(1);
}

export const env: ApiEnv = parseResult.data;
export const webOrigins = env.WEB_ORIGINS.split(',').map((s) => s.trim());
