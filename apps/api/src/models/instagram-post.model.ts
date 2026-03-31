import { model, models, Schema, type Model } from 'mongoose';

import type { InstagramMediaType } from '@newdeal/shared';

export interface InstagramPostDocument {
  postId: string;
  shortcode?: string;
  permalink: string;
  caption: string;
  extractedPropertyCodes: string[];
  publishedAt: Date;
  mediaUrl: string;
  mediaType: InstagramMediaType;
  likeCount?: number;
  commentCount?: number;
  rawData?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const instagramPostSchema = new Schema<InstagramPostDocument>(
  {
    postId: { type: String, required: true, trim: true },
    shortcode: { type: String, trim: true },
    permalink: { type: String, required: true, trim: true },
    caption: { type: String, required: true, default: '' },
    extractedPropertyCodes: {
      type: [String],
      required: true,
      default: [],
    },
    publishedAt: { type: Date, required: true, default: Date.now },
    mediaUrl: { type: String, required: true, trim: true },
    mediaType: {
      type: String,
      enum: ['image', 'video', 'carousel', 'unknown'],
      required: true,
      default: 'unknown',
    },
    likeCount: { type: Number, min: 0 },
    commentCount: { type: Number, min: 0 },
    rawData: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

instagramPostSchema.index({ postId: 1 }, { unique: true, name: 'uq_instagram_post_id' });
instagramPostSchema.index({ shortcode: 1 }, { unique: true, sparse: true, name: 'uq_instagram_shortcode' });
instagramPostSchema.index(
  { permalink: 1 },
  { unique: true, sparse: true, name: 'uq_instagram_permalink' },
);
instagramPostSchema.index({ extractedPropertyCodes: 1 }, { name: 'idx_instagram_property_codes' });
instagramPostSchema.index(
  { extractedPropertyCodes: 1, publishedAt: -1 },
  { name: 'idx_instagram_property_codes_published_at' },
);
instagramPostSchema.index({ publishedAt: -1 }, { name: 'idx_instagram_published_at' });

export const InstagramPostModel =
  (models.InstagramPost as Model<InstagramPostDocument>) ||
  model<InstagramPostDocument>('InstagramPost', instagramPostSchema);
