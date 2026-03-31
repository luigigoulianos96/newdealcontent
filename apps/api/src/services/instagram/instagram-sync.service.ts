import type { AnyBulkWriteOperation } from 'mongoose';

import type { InstagramSyncResult } from '@newdeal/shared';

import { ensureMongoConnection } from '../../config/mongo';
import { InstagramPostModel, type InstagramPostDocument } from '../../models';
import { extractPropertyCodesFromCaption } from './instagram-caption.utils';
import { createInstagramProvider } from './providers/instagram-provider.factory';

export async function syncInstagramPosts(): Promise<InstagramSyncResult> {
  await ensureMongoConnection();

  const provider = createInstagramProvider();
  const posts = await provider.fetchPosts();
  const syncedAt = new Date();

  if (posts.length === 0) {
    return {
      fetched: 0,
      upserted: 0,
      provider: provider.name,
      syncedAt: syncedAt.toISOString(),
    };
  }

  const operations: AnyBulkWriteOperation<InstagramPostDocument>[] = posts.map((post) => ({
    updateOne: {
      filter: { postId: post.externalId },
      update: {
        $set: {
          postId: post.externalId,
          caption: post.caption,
          publishedAt: post.publishedAt,
          mediaUrl: post.mediaUrl,
          permalink: post.permalink,
          mediaType: post.mediaType,
          extractedPropertyCodes: extractPropertyCodesFromCaption(post.caption),
          rawData: post.rawData,
        },
      },
      upsert: true,
    },
  }));

  await InstagramPostModel.bulkWrite(operations, { ordered: false });

  return {
    fetched: posts.length,
    upserted: posts.length,
    provider: provider.name,
    syncedAt: syncedAt.toISOString(),
  };
}
