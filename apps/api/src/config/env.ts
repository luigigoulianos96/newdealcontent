import dotenv from 'dotenv';

dotenv.config();

export interface ApiEnv {
  nodeEnv: string;
  port: number;
  mongodbUri: string;
  mongodbDbName: string;
  instagramProvider: 'mock' | 'meta';
  instagramGraphApiToken?: string;
  instagramBusinessAccountId?: string;
  instagramCaptionsEndpoint: string;
  instagramCaptionsSecret: string;
  instagramCaptionsId: string;
  instagramCaptionsLimit: number;
  matchingRecentlyPostedDays: number;
  matchingNeedsRepostDays: number;
  jwtSecret: string;
  jwtExpiresIn: string;
}

export function getApiEnv(): ApiEnv {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 4000),
    mongodbUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/newdeal',
    mongodbDbName: process.env.MONGODB_DB_NAME ?? 'newdeal',
    instagramProvider: process.env.INSTAGRAM_PROVIDER === 'meta' ? 'meta' : 'mock',
    instagramGraphApiToken: process.env.INSTAGRAM_GRAPH_API_TOKEN,
    instagramBusinessAccountId: process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID,
    instagramCaptionsEndpoint:
      process.env.INSTAGRAM_CAPTIONS_ENDPOINT ??
      'https://backend.questad.doitforme.eu/meta/getInstagramCaptions',
    instagramCaptionsSecret:
      process.env.INSTAGRAM_CAPTIONS_SECRET ?? 'liontosvibecoding',
    instagramCaptionsId: process.env.INSTAGRAM_CAPTIONS_ID ?? '17841403931904648',
    instagramCaptionsLimit: Number(process.env.INSTAGRAM_CAPTIONS_LIMIT ?? 20),
    matchingRecentlyPostedDays: Number(process.env.MATCHING_RECENTLY_POSTED_DAYS ?? 7),
    matchingNeedsRepostDays: Number(process.env.MATCHING_NEEDS_REPOST_DAYS ?? 30),
    jwtSecret: process.env.JWT_SECRET ?? 'change-me-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  };
}
