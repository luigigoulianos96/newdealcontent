import type { ContentTaskStatus, ListingMatchStatus } from '@newdeal/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createContentTask,
  fetchContentTasks,
  fetchListings,
  runMatching,
  syncListings,
} from './api';

export function useListings(params: { status: ListingMatchStatus | 'all'; q: string }) {
  return useQuery({
    queryKey: ['listings', params.status, params.q],
    queryFn: () => fetchListings(params),
  });
}

export function useCreateContentTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createContentTask,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useSyncListings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: syncListings,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useRunMatching() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: runMatching,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useContentTasks(params?: { limit?: number; status?: ContentTaskStatus }) {
  return useQuery({
    queryKey: ['content-tasks', params?.limit ?? 500, params?.status ?? 'all'],
    queryFn: () => fetchContentTasks(params),
  });
}
