import type { ListingSyncResult } from '@newdeal/shared';

export interface ParsedListing {
  propertyCode: string;
  title: string;
  url: string;
  price?: number;
  location?: string;
  category?: string;
  thumbnail?: string;
}

export interface ParsedListingsPage {
  listings: ParsedListing[];
  totalPages: number;
  totalResults?: number;
}
export type ListingsSyncResult = ListingSyncResult;
