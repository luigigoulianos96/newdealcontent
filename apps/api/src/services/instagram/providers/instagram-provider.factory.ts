import { getApiEnv } from '../../../config/env';
import { MetaGraphInstagramProvider } from './meta-graph-instagram.provider';
import { MockInstagramProvider } from './mock-instagram.provider';
import type { InstagramProvider } from './instagram-provider.interface';

export function createInstagramProvider(): InstagramProvider {
  const env = getApiEnv();

  if (env.instagramProvider === 'meta') {
    return new MetaGraphInstagramProvider({
      endpoint: env.instagramCaptionsEndpoint,
      secret: env.instagramCaptionsSecret,
      instagramId: env.instagramCaptionsId,
      limit: env.instagramCaptionsLimit,
    });
  }

  return new MockInstagramProvider();
}
