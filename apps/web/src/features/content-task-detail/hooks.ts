import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { deleteTaskAsset, fetchContentTaskDetail, patchContentTask, uploadTaskAssets } from './api';

export function useContentTaskDetail(taskId: string) {
  return useQuery({
    queryKey: ['content-task-detail', taskId],
    queryFn: () => fetchContentTaskDetail(taskId),
    enabled: Boolean(taskId),
  });
}

export function usePatchContentTask(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => patchContentTask(taskId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['content-task-detail', taskId] });
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useUploadTaskAssets(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (files: File[]) => uploadTaskAssets(taskId, files),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['content-task-detail', taskId] });
    },
  });
}

export function useDeleteTaskAsset(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (assetId: string) => deleteTaskAsset(taskId, assetId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['content-task-detail', taskId] });
    },
  });
}
