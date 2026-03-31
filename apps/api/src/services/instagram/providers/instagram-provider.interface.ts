import type { InstagramMediaType, InstagramProviderName } from '@newdeal/shared';

export interface InstagramProviderPost {
  externalId: string;
  caption: string;
  publishedAt: Date;
  mediaUrl: string;
  permalink: string;
  mediaType: InstagramMediaType;
  rawData?: Record<string, unknown>;
}

export interface InstagramProvider {
  readonly name: InstagramProviderName;
  fetchPosts(): Promise<InstagramProviderPost[]>;
}
