import type { AnyBulkWriteOperation } from 'mongoose';

import type { ListingMatchStatus, MatchingRunResult } from '@newdeal/shared';

import { getApiEnv } from '../../config/env';
import { ensureMongoConnection } from '../../config/mongo';
import {
  InstagramPostModel,
  ListingModel,
  type InstagramPostDocument,
  type ListingDocument,
} from '../../models';
import { normalizePropertyCode } from '../../utils/property-code';
import { extractPropertyCodesFromCaption } from '../instagram';

export interface MatchingThresholds {
  recentlyPostedDays: number;
  needsRepostDays: number;
}

function getDefaultThresholds(): MatchingThresholds {
  const env = getApiEnv();
  return {
    recentlyPostedDays: env.matchingRecentlyPostedDays,
    needsRepostDays: env.matchingNeedsRepostDays,
  };
}

function resolveThresholds(input?: Partial<MatchingThresholds>): MatchingThresholds {
  const defaults = getDefaultThresholds();
  const recentlyPostedDays = Number(input?.recentlyPostedDays ?? defaults.recentlyPostedDays);
  const needsRepostDays = Number(input?.needsRepostDays ?? defaults.needsRepostDays);

  if (!Number.isFinite(recentlyPostedDays) || recentlyPostedDays < 0) {
    throw new Error('recentlyPostedDays must be a non-negative number.');
  }
  if (!Number.isFinite(needsRepostDays) || needsRepostDays < 0) {
    throw new Error('needsRepostDays must be a non-negative number.');
  }
  if (needsRepostDays < recentlyPostedDays) {
    throw new Error('needsRepostDays must be greater than or equal to recentlyPostedDays.');
  }

  return {
    recentlyPostedDays,
    needsRepostDays,
  };
}

function getPostCodes(post: Pick<InstagramPostDocument, 'extractedPropertyCodes' | 'caption'>): string[] {
  const fromStored = (post.extractedPropertyCodes ?? []).map(normalizePropertyCode);
  const fromCaption = extractPropertyCodesFromCaption(post.caption);
  return [...new Set([...fromStored, ...fromCaption])];
}

function getAgeInDays(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
}

function classifyMatchStatus(
  lastInstagramPostAt: Date | undefined,
  now: Date,
  thresholds: MatchingThresholds,
): ListingMatchStatus {
  if (!lastInstagramPostAt) {
    return 'never_posted';
  }

  const ageInDays = getAgeInDays(lastInstagramPostAt, now);
  if (ageInDays > thresholds.needsRepostDays) {
    return 'needs_repost';
  }
  if (ageInDays <= thresholds.recentlyPostedDays) {
    return 'recently_posted';
  }

  return 'recently_posted';
}

export async function runListingsInstagramMatching(
  inputThresholds?: Partial<MatchingThresholds>,
): Promise<MatchingRunResult> {
  await ensureMongoConnection();

  const thresholds = resolveThresholds(inputThresholds);
  const now = new Date();

  const [listings, posts] = await Promise.all([
    ListingModel.find({ isActive: true }).select('propertyCode').lean<ListingDocument[]>(),
    InstagramPostModel.find({})
      .select('caption extractedPropertyCodes publishedAt')
      .lean<InstagramPostDocument[]>(),
  ]);

  const latestPostByCode = new Map<string, Date>();
  for (const post of posts) {
    const codes = getPostCodes(post);
    for (const code of codes) {
      const current = latestPostByCode.get(code);
      if (!current || post.publishedAt > current) {
        latestPostByCode.set(code, post.publishedAt);
      }
    }
  }

  let neverPosted = 0;
  let needsRepost = 0;
  let recentlyPosted = 0;

  const operations: AnyBulkWriteOperation<ListingDocument>[] = listings.map((listing) => {
    const listingCode = normalizePropertyCode(listing.propertyCode);
    const lastInstagramPostAt = latestPostByCode.get(listingCode);
    const matchStatus = classifyMatchStatus(lastInstagramPostAt, now, thresholds);

    if (matchStatus === 'never_posted') {
      neverPosted += 1;
    } else if (matchStatus === 'needs_repost') {
      needsRepost += 1;
    } else {
      recentlyPosted += 1;
    }

    return {
      updateOne: {
        filter: { propertyCode: listing.propertyCode },
        update: lastInstagramPostAt
          ? {
              $set: {
                matchStatus,
                lastInstagramPostAt,
              },
            }
          : {
              $set: {
                matchStatus,
              },
              $unset: {
                lastInstagramPostAt: 1,
              },
            },
      },
    };
  });

  if (operations.length > 0) {
    await ListingModel.bulkWrite(operations, { ordered: false });
  }

  return {
    processed: listings.length,
    neverPosted,
    needsRepost,
    recentlyPosted,
    thresholds,
    ranAt: now.toISOString(),
  };
}

export async function getUnpostedListings(limit = 100): Promise<ListingDocument[]> {
  await ensureMongoConnection();
  return ListingModel.find({ isActive: true, matchStatus: 'never_posted' })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean<ListingDocument[]>();
}

export async function getRepostCandidateListings(limit = 100): Promise<ListingDocument[]> {
  await ensureMongoConnection();
  return ListingModel.find({ isActive: true, matchStatus: 'needs_repost' })
    .sort({ lastInstagramPostAt: 1, updatedAt: -1 })
    .limit(limit)
    .lean<ListingDocument[]>();
}
