import { model, models, Schema, type Model } from 'mongoose';

import type { UserRole } from '@newdeal/shared';

export interface UserDocument {
  _id: Schema.Types.ObjectId;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  passwordHash: string;
  instagramHandle?: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, trim: true, lowercase: true },
    fullName: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['admin', 'content_creator', 'designer', 'copywriter'],
      required: true,
    },
    isActive: { type: Boolean, required: true, default: true },
    passwordHash: { type: String, required: true, select: false },
    instagramHandle: { type: String, trim: true },
    lastLoginAt: { type: Date },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

userSchema.index({ email: 1 }, { unique: true, name: 'uq_user_email' });
userSchema.index(
  { instagramHandle: 1 },
  { unique: true, sparse: true, name: 'uq_user_instagram_handle' },
);
userSchema.index({ role: 1, isActive: 1 }, { name: 'idx_user_role_active' });

export const UserModel =
  (models.User as Model<UserDocument>) || model<UserDocument>('User', userSchema);
