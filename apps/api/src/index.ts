import { createApp } from './app';
import { getApiEnv } from './config/env';
import { ensureMongoConnection, getMongoConfig } from './config/mongo';

const env = getApiEnv();

const app = createApp();

const mongo = getMongoConfig();
console.info(`[api] Mongo configured for db "${mongo.dbName}" at ${mongo.uri}`);

async function start() {
  await ensureMongoConnection();
  console.info('[api] Mongo connection established.');

  app.listen(env.port, () => {
    console.info(`[api] Server running on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error('[api] Failed to start server:', error);
  process.exit(1);
});
