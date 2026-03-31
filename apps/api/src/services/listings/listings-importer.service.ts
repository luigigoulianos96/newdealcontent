import type { AnyBulkWriteOperation } from 'mongoose';

import { ensureMongoConnection } from '../../config/mongo';
import { ListingModel, type ListingDocument } from '../../models';
import { fetchListingsPageHtml } from './listings-source.client';
import { mapCategoryToListingType, parseListingsPage } from './listings.parser';
import type { ListingsSyncResult, ParsedListing } from './types';

function deduplicateByPropertyCode(listings: ParsedListing[]): ParsedListing[] {
  const map = new Map<string, ParsedListing>();

  for (const listing of listings) {
    map.set(listing.propertyCode, listing);
  }

  return [...map.values()];
}

async function fetchAllListings(): Promise<{ listings: ParsedListing[]; pagesFetched: number }> {
  const firstPageHtml = await fetchListingsPageHtml(1);
  const firstPage = parseListingsPage(firstPageHtml);

  let pagesFetched = 1;
  const allListings: ParsedListing[] = [...firstPage.listings];
  const pageSize = Math.max(firstPage.listings.length, 1);
  const estimatedPagesFromResults = firstPage.totalResults
    ? Math.ceil(firstPage.totalResults / pageSize)
    : 1;
  const hardMaxPages = Math.max(firstPage.totalPages, estimatedPagesFromResults, 1);

  for (let page = 2; page <= hardMaxPages; page += 1) {
    const pageHtml = await fetchListingsPageHtml(page);
    const parsedPage = parseListingsPage(pageHtml);
    if (parsedPage.listings.length === 0) {
      break;
    }
    allListings.push(...parsedPage.listings);
    pagesFetched += 1;
  }

  return {
    listings: deduplicateByPropertyCode(allListings),
    pagesFetched,
  };
}

export async function syncListingsFromSource(): Promise<ListingsSyncResult> {
  await ensureMongoConnection();

  const syncTime = new Date();
  const { listings, pagesFetched } = await fetchAllListings();

  if (listings.length === 0) {
    throw new Error('No listings were parsed from source, sync aborted to avoid deactivating all records.');
  }

  const bulkOperations: AnyBulkWriteOperation<ListingDocument>[] = listings.map((listing) => ({
    updateOne: {
      filter: { propertyCode: listing.propertyCode },
      update: {
        $set: {
          title: listing.title,
          url: listing.url,
          price: listing.price,
          location: listing.location,
          category: listing.category,
          thumbnail: listing.thumbnail,
          listingType: mapCategoryToListingType(listing.category),
          isActive: true,
          lastSeenAt: syncTime,
          rawData: {
            source: 'https://www.newdealprime.gr/listings_async',
          },
        },
        $setOnInsert: {
          importedAt: syncTime,
          matchStatus: 'never_posted',
          currency: 'EUR',
        },
      },
      upsert: true,
    },
  }));

  await ListingModel.bulkWrite(bulkOperations, { ordered: false });

  const propertyCodes = listings.map((listing) => listing.propertyCode);
  const inactiveResult = await ListingModel.updateMany(
    {
      isActive: true,
      propertyCode: { $nin: propertyCodes },
    },
    {
      $set: {
        isActive: false,
        lastSeenAt: syncTime,
      },
    },
  );

  return {
    fetched: listings.length,
    upserted: listings.length,
    inactiveMarked: inactiveResult.modifiedCount,
    pagesFetched,
    source: 'https://www.newdealprime.gr/listings',
    syncedAt: syncTime.toISOString(),
  };
}
