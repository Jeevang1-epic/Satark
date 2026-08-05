import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './middleware/redactLogger.js';

const app = createApp();

app.listen(env.PORT, () => {
  logger.info(
    { port: env.PORT, env: env.NODE_ENV },
    `Satark API server running on port ${env.PORT}`,
  );
});
