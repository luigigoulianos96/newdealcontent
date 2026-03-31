import { load } from 'cheerio';

import type { ListingType } from '@newdeal/shared';

import { extractFirstPropertyCode } from '../../utils/property-code';
import type { ParsedListing, ParsedListingsPage } from './types';

const BASE_URL = 'https://www.newdealprime.gr';

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function normalizePropertyCode(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }
  return extractFirstPropertyCode(value);
}

export function parsePrice(value?: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const cleaned = value.replace(/[^\d.,-]/g, '').trim();
  if (!cleaned) {
    return undefined;
  }

  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned.replace(/,/g, '');
  const parsed = Number.parseFloat(normalized);

  return Number.isFinite(parsed) ? parsed : undefined;
}

export function mapCategoryToListingType(category?: string): ListingType {
  if (!category) {
    return 'other';
  }

  const upper = category.toUpperCase();
  if (upper.includes('ΠΩΛ') || upper.includes('SALE')) {
    return 'sale';
  }
  if (upper.includes('ΕΝΟΙΚ') || upper.includes('RENT')) {
    return 'rent';
  }
  return 'other';
}

function extractThumbnailFromStyle(style?: string): string | undefined {
  if (!style) {
    return undefined;
  }

  const match = style.match(/url\((['"]?)(.*?)\1\)/i);
  if (!match?.[2]) {
    return undefined;
  }

  try {
    return new URL(match[2], BASE_URL).toString();
  } catch {
    return undefined;
  }
}

export function parseListingsPage(html: string): ParsedListingsPage {
  const $ = load(html);
  const listings: ParsedListing[] = [];
  const pageIds: number[] = [];
  const resultsText = normalizeWhitespace($('h1.fs-14').first().text());

  $('.pagination-list').each((_index, element) => {
    const pageId = Number.parseInt($(element).attr('data-id') ?? '', 10);
    if (Number.isFinite(pageId)) {
      pageIds.push(pageId);
    }
  });

  $('.property-item').each((_index, element) => {
    const propertyCodeText = normalizeWhitespace($(element).find('.prop-id').text());
    const propertyCode = normalizePropertyCode(propertyCodeText);
    if (!propertyCode) {
      return;
    }

    const title = normalizeWhitespace($(element).find('h2').first().text());
    const rawUrl = ($(element).find('a.prop-link').attr('href') ?? '').trim();
    const priceText = normalizeWhitespace($(element).find('.listing-price .fw-bold').first().text());
    const location = normalizeWhitespace($(element).find('.card-body > span').first().text());
    const category = normalizeWhitespace($(element).find('.labels .label').first().text());
    const thumbnailStyle = $(element).find('.card-img').attr('style');
    const thumbnail = extractThumbnailFromStyle(thumbnailStyle);

    if (!title || !rawUrl) {
      return;
    }

    let url = rawUrl;
    try {
      url = new URL(rawUrl, BASE_URL).toString();
    } catch {
      return;
    }

    listings.push({
      propertyCode,
      title,
      url,
      price: parsePrice(priceText),
      location: location || undefined,
      category: category || undefined,
      thumbnail,
    });
  });

  const totalPages = pageIds.length > 0 ? Math.max(...pageIds) : 1;
  const totalResultsMatch = resultsText.match(/(\d+)/);
  const totalResults = totalResultsMatch ? Number.parseInt(totalResultsMatch[1], 10) : undefined;

  return {
    listings,
    totalPages,
    totalResults: Number.isFinite(totalResults) ? totalResults : undefined,
  };
}
