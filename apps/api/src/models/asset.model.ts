import { model, models, Schema, type Model, type Types } from 'mongoose';

import type { AssetType } from '@newdeal/shared';

export interface AssetDocument {
  propertyCode: string;
  contentTaskId?: Types.ObjectId;
  type: AssetType;
  url: string;
  thumbnailUrl?: string;
  mimeType?: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  uploadedByUserId?: Types.ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const assetSchema = new Schema<AssetDocument>(
  {
    propertyCode: { type: String, required: true, trim: true },
    contentTaskId: { type: Schema.Types.ObjectId, ref: 'ContentTask' },
    type: {
      type: String,
      enum: ['image', 'video'],
      required: true,
    },
    url: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, trim: true },
    mimeType: { type: String, trim: true },
    sizeBytes: { type: Number, min: 0 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
    durationSeconds: { type: Number, min: 0 },
    uploadedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

assetSchema.index({ propertyCode: 1, type: 1 }, { name: 'idx_asset_property_type' });
assetSchema.index({ contentTaskId: 1, createdAt: -1 }, { name: 'idx_asset_content_task_created_at' });
assetSchema.index({ uploadedByUserId: 1, createdAt: -1 }, { name: 'idx_asset_uploaded_by_created_at' });

export const AssetModel =
  (models.Asset as Model<AssetDocument>) || model<AssetDocument>('Asset', assetSchema);
