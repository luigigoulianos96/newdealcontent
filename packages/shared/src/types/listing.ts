import type { ListingMatchStatus } from './workflow';

export type ListingType = 'sale' | 'rent' | 'other';

export interface Listing {
  propertyCode: string;
  url: string;
  title: string;
  description?: string;
  location?: string;
  price?: number;
  currency?: string;
  category?: string;
  thumbnail?: string;
  listingType: ListingType;
  bedrooms?: number;
  bathrooms?: number;
  areaSqm?: number;
  matchStatus: ListingMatchStatus;
  isActive: boolean;
  lastInstagramPostAt?: string;
  importedAt: string;
  lastSeenAt: string;
  rawData?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ListingSyncResult {
  fetched: number;
  upserted: number;
  inactiveMarked: number;
  pagesFetched: number;
  source: string;
  syncedAt: string;
}

export interface MatchingRunResult {
  processed: number;
  neverPosted: number;
  needsRepost: number;
  recentlyPosted: number;
  thresholds: {
    recentlyPostedDays: number;
    needsRepostDays: number;
  };
  ranAt: string;
}
