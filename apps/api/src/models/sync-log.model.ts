import { model, models, Schema, type Model } from 'mongoose';

import type { SyncSource, SyncStatus } from '@newdeal/shared';

export interface SyncLogDocument {
  source: SyncSource;
  status: SyncStatus;
  startedAt: Date;
  finishedAt?: Date;
  durationMs?: number;
  itemsFetched: number;
  itemsCreated: number;
  itemsUpdated: number;
  itemsFailed: number;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const syncLogSchema = new Schema<SyncLogDocument>(
  {
    source: {
      type: String,
      enum: ['listings', 'instagram'],
      required: true,
    },
    status: {
      type: String,
      enum: ['started', 'success', 'partial', 'failed'],
      required: true,
    },
    startedAt: { type: Date, required: true, default: Date.now },
    finishedAt: { type: Date },
    durationMs: { type: Number, min: 0 },
    itemsFetched: { type: Number, required: true, default: 0, min: 0 },
    itemsCreated: { type: Number, required: true, default: 0, min: 0 },
    itemsUpdated: { type: Number, required: true, default: 0, min: 0 },
    itemsFailed: { type: Number, required: true, default: 0, min: 0 },
    errorMessage: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

syncLogSchema.index({ source: 1, startedAt: -1 }, { name: 'idx_sync_log_source_started_at' });
syncLogSchema.index({ status: 1, startedAt: -1 }, { name: 'idx_sync_log_status_started_at' });
syncLogSchema.index({ startedAt: -1 }, { name: 'idx_sync_log_started_at' });

export const SyncLogModel =
  (models.SyncLog as Model<SyncLogDocument>) || model<SyncLogDocument>('SyncLog', syncLogSchema);
