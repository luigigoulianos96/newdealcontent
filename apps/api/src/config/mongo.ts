import mongoose from 'mongoose';

import { getApiEnv } from './env';

export interface MongoConfig {
  uri: string;
  dbName: string;
}

export function getMongoConfig(): MongoConfig {
  const env = getApiEnv();

  return {
    uri: env.mongodbUri,
    dbName: env.mongodbDbName,
  };
}

export async function connectMongo(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const { uri, dbName } = getMongoConfig();

  await mongoose.connect(uri, {
    dbName,
  });
}

let mongoConnectionPromise: Promise<void> | null = null;

export async function ensureMongoConnection(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!mongoConnectionPromise) {
    mongoConnectionPromise = connectMongo().finally(() => {
      mongoConnectionPromise = null;
    });
  }

  await mongoConnectionPromise;
}
