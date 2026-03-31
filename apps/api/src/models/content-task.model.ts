import { model, models, Schema, type Model, type Types } from 'mongoose';

import type { ContentTaskPriority, ContentTaskStatus } from '@newdeal/shared';

export interface ContentTaskDocument {
  _id: Types.ObjectId;
  propertyCode: string;
  listingId?: Types.ObjectId;
  status: ContentTaskStatus;
  priority: ContentTaskPriority;
  title?: string;
  brief?: string;
  notes?: string;
  captionDraft?: string;
  finalCaption?: string;
  copywriterNotes?: string;
  designerNotes?: string;
  designerUserId?: Types.ObjectId;
  copywriterUserId?: Types.ObjectId;
  dueDate?: Date;
  assetIds: Types.ObjectId[];
  activities: {
    _id: Types.ObjectId;
    type: string;
    message: string;
    actorUserId?: Types.ObjectId;
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const contentTaskActivitySchema = new Schema(
  {
    type: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    actorUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { _id: true, id: false, versionKey: false },
);

const contentTaskSchema = new Schema<ContentTaskDocument>(
  {
    propertyCode: { type: String, required: true, trim: true },
    listingId: { type: Schema.Types.ObjectId, ref: 'Listing' },
    status: {
      type: String,
      enum: [
        'candidate',
        'selected',
        'waiting_design',
        'design_uploaded',
        'waiting_copy',
        'copy_ready',
        'approved',
        'published',
      ],
      required: true,
      default: 'candidate',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      required: true,
      default: 'medium',
    },
    title: { type: String, trim: true },
    brief: { type: String },
    notes: { type: String },
    captionDraft: { type: String },
    finalCaption: { type: String },
    copywriterNotes: { type: String },
    designerNotes: { type: String },
    designerUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    copywriterUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    dueDate: { type: Date },
    assetIds: [{ type: Schema.Types.ObjectId, ref: 'Asset' }],
    activities: { type: [contentTaskActivitySchema], default: [] },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

contentTaskSchema.index({ propertyCode: 1, status: 1 }, { name: 'idx_content_task_property_status' });
contentTaskSchema.index(
  { designerUserId: 1, status: 1, dueDate: 1 },
  { name: 'idx_content_task_designer_status_due_date' },
);
contentTaskSchema.index(
  { copywriterUserId: 1, status: 1, dueDate: 1 },
  { name: 'idx_content_task_copywriter_status_due_date' },
);
contentTaskSchema.index({ updatedAt: -1 }, { name: 'idx_content_task_updated_at' });

export const ContentTaskModel =
  (models.ContentTask as Model<ContentTaskDocument>) ||
  model<ContentTaskDocument>('ContentTask', contentTaskSchema);
