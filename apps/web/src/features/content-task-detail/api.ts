import type { ContentTask, User } from '@newdeal/shared';

import { clearAccessToken, getAccessToken } from '../auth/token';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

interface ListingSummary {
  propertyCode: string;
  title: string;
  location?: string;
  price?: number;
  url: string;
}

interface AssetSummary {
  _id: string;
  url: string;
  type: 'image' | 'video';
  mimeType?: string;
  createdAt: string;
}

export interface ContentTaskDetailResponse {
  task: ContentTask & { _id?: string };
  listing: ListingSummary | null;
  assets: AssetSummary[];
  assignedUsers: {
    designer?: Partial<Pick<User, 'id' | 'fullName' | 'email' | 'role'>> & { _id?: string };
    copywriter?: Partial<Pick<User, 'id' | 'fullName' | 'email' | 'role'>> & { _id?: string };
  };
}

function getAuthHeaders(): HeadersInit {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function handleUnauthorized(response: Response): void {
  if (response.status === 401) {
    clearAccessToken();
    window.location.replace('/login');
  }
}

export async function fetchContentTaskDetail(taskId: string): Promise<ContentTaskDetailResponse> {
  const response = await fetch(`${API_URL}/api/content-tasks/${taskId}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  handleUnauthorized(response);

  if (!response.ok) {
    throw new Error(`Failed to load task detail (${response.status})`);
  }

  const payload = (await response.json()) as ContentTaskDetailResponse;
  const normalizedAssets = payload.assets.map((asset) => ({
    ...asset,
    url: asset.url.startsWith('http') ? asset.url : `${API_URL}${asset.url}`,
  }));

  return {
    ...payload,
    assets: normalizedAssets,
  };
}

export async function patchContentTask(
  taskId: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const response = await fetch(`${API_URL}/api/content-tasks/${taskId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  handleUnauthorized(response);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Failed to update task (${response.status})`);
  }
}

export async function uploadTaskAssets(taskId: string, files: File[]): Promise<void> {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));

  const response = await fetch(`${API_URL}/api/content-tasks/${taskId}/assets`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });
  handleUnauthorized(response);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Failed to upload assets (${response.status})`);
  }
}

export async function deleteTaskAsset(taskId: string, assetId: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/content-tasks/${taskId}/assets/${assetId}`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeaders(),
    },
  });
  handleUnauthorized(response);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Failed to delete asset (${response.status})`);
  }
}
