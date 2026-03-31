export type AssetType = 'image' | 'video';

export interface Asset {
  propertyCode: string;
  contentTaskId?: string;
  type: AssetType;
  url: string;
  thumbnailUrl?: string;
  mimeType?: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  uploadedByUserId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}
