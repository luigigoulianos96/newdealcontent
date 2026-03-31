export type SyncSource = 'listings' | 'instagram';
export type SyncStatus = 'started' | 'success' | 'partial' | 'failed';

export interface SyncLog {
  source: SyncSource;
  status: SyncStatus;
  startedAt: string;
  finishedAt?: string;
  durationMs?: number;
  itemsFetched: number;
  itemsCreated: number;
  itemsUpdated: number;
  itemsFailed: number;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}
