import { model, models, Schema, type Model } from 'mongoose';

import type { ListingMatchStatus, ListingType } from '@newdeal/shared';

export interface ListingDocument {
  _id: Schema.Types.ObjectId;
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
  lastInstagramPostAt?: Date;
  importedAt: Date;
  lastSeenAt: Date;
  rawData?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<ListingDocument>(
  {
    propertyCode: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    location: { type: String, trim: true },
    price: { type: Number },
    currency: { type: String, trim: true },
    category: { type: String, trim: true },
    thumbnail: { type: String, trim: true },
    listingType: {
      type: String,
      enum: ['sale', 'rent', 'other'],
      default: 'other',
      required: true,
    },
    bedrooms: { type: Number, min: 0 },
    bathrooms: { type: Number, min: 0 },
    areaSqm: { type: Number, min: 0 },
    matchStatus: {
      type: String,
      enum: ['never_posted', 'needs_repost', 'recently_posted'],
      default: 'never_posted',
      required: true,
    },
    isActive: { type: Boolean, required: true, default: true },
    lastInstagramPostAt: { type: Date },
    importedAt: { type: Date, required: true, default: Date.now },
    lastSeenAt: { type: Date, required: true, default: Date.now },
    rawData: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

listingSchema.index({ propertyCode: 1 }, { unique: true, name: 'uq_listing_property_code' });
listingSchema.index({ isActive: 1, updatedAt: -1 }, { name: 'idx_listing_is_active_updated_at' });
listingSchema.index({ matchStatus: 1, updatedAt: -1 }, { name: 'idx_listing_match_status_updated_at' });
listingSchema.index({ lastSeenAt: -1 }, { name: 'idx_listing_last_seen_at' });
listingSchema.index({ category: 1 }, { name: 'idx_listing_category' });
listingSchema.index(
  { matchStatus: 1, lastInstagramPostAt: -1 },
  { name: 'idx_listing_status_last_instagram_post_at' },
);

export const ListingModel =
  (models.Listing as Model<ListingDocument>) ||
  model<ListingDocument>('Listing', listingSchema);
