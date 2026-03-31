export type InstagramMediaType = 'image' | 'video' | 'carousel' | 'unknown';

export interface InstagramPost {
  postId: string;
  shortcode?: string;
  permalink: string;
  caption: string;
  extractedPropertyCodes: string[];
  publishedAt: string;
  mediaUrl: string;
  mediaType: InstagramMediaType;
  likeCount?: number;
  commentCount?: number;
  rawData?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export type InstagramProviderName = 'mock' | 'meta';

export interface InstagramSyncResult {
  fetched: number;
  upserted: number;
  provider: InstagramProviderName;
  syncedAt: string;
}
