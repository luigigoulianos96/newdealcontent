import type {
  ContentTask,
  ContentTaskStatus,
  Listing,
  ListingMatchStatus,
  MatchingRunResult,
} from '@newdeal/shared';

import { clearAccessToken, getAccessToken } from '../auth/token';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

interface ListingsResponse {
  count: number;
  items: Listing[];
}

interface CreateTaskPayload {
  propertyCode: string;
  title: string;
}

interface CreatedTask {
  _id: string;
}

export type ContentTaskListItem = ContentTask & { _id?: string };

interface ContentTasksResponse {
  count: number;
  items: ContentTaskListItem[];
}

export interface ListingsSyncResponse {
  fetched: number;
  upserted: number;
  inactiveMarked: number;
  pagesFetched: number;
  source: string;
  syncedAt: string;
}

function getAuthHeaders(): HeadersInit {
  const token = getAccessToken();
  if (!token) {
    return {};
  }
  return { Authorization: `Bearer ${token}` };
}

function handleUnauthorized(response: Response): void {
  if (response.status === 401) {
    clearAccessToken();
    window.location.replace('/login');
  }
}

export async function fetchListings(params: {
  status: ListingMatchStatus | 'all';
  q: string;
}): Promise<ListingsResponse> {
  const search = new URLSearchParams();
  if (params.status !== 'all') {
    search.set('status', params.status);
  }
  if (params.q.trim()) {
    search.set('q', params.q.trim());
  }
  search.set('limit', '300');
  search.set('sort', 'post_date');

  const response = await fetch(`${API_URL}/api/listings?${search.toString()}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  handleUnauthorized(response);

  if (!response.ok) {
    throw new Error(`Failed to load listings (${response.status})`);
  }

  return response.json() as Promise<ListingsResponse>;
}

export async function createContentTask(payload: CreateTaskPayload): Promise<CreatedTask> {
  const response = await fetch(`${API_URL}/api/content-tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  handleUnauthorized(response);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Failed to create task (${response.status})`);
  }

  return response.json() as Promise<CreatedTask>;
}

export async function syncListings(): Promise<ListingsSyncResponse> {
  const response = await fetch(`${API_URL}/api/listings/sync`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
  });
  handleUnauthorized(response);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Failed to sync listings (${response.status})`);
  }

  return response.json() as Promise<ListingsSyncResponse>;
}

export async function runMatching(): Promise<MatchingRunResult> {
  const response = await fetch(`${API_URL}/api/matching/run`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
  });
  handleUnauthorized(response);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Failed to run matching (${response.status})`);
  }

  return response.json() as Promise<MatchingRunResult>;
}

export async function fetchContentTasks(params?: {
  limit?: number;
  status?: ContentTaskStatus;
}): Promise<ContentTasksResponse> {
  const search = new URLSearchParams();
  search.set('limit', String(params?.limit ?? 500));
  if (params?.status) {
    search.set('status', params.status);
  }

  const response = await fetch(`${API_URL}/api/content-tasks?${search.toString()}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  handleUnauthorized(response);

  if (!response.ok) {
    throw new Error(`Failed to load content tasks (${response.status})`);
  }

  return response.json() as Promise<ContentTasksResponse>;
}
