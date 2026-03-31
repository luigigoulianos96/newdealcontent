import type { ContentTaskStatus } from '@newdeal/shared';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import {
  ActivityTimeline,
  AssetDropzone,
  AssetGallery,
  SectionCard,
} from '../features/content-task-detail/components';
import {
  useContentTaskDetail,
  useDeleteTaskAsset,
  usePatchContentTask,
  useUploadTaskAssets,
} from '../features/content-task-detail/hooks';

const STATUSES: ContentTaskStatus[] = [
  'candidate',
  'selected',
  'waiting_design',
  'design_uploaded',
  'waiting_copy',
  'copy_ready',
  'approved',
  'published',
];

export function ContentTaskDetailPage() {
  const { id = '' } = useParams();
  const detailQuery = useContentTaskDetail(id);
  const patchTask = usePatchContentTask(id);
  const uploadAssets = useUploadTaskAssets(id);
  const deleteAsset = useDeleteTaskAsset(id);

  const task = detailQuery.data?.task;
  const listing = detailQuery.data?.listing;
  const assets = detailQuery.data?.assets ?? [];
  const activities = task?.activities ?? [];

  const [notes, setNotes] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [finalCaption, setFinalCaption] = useState('');
  const [status, setStatus] = useState<ContentTaskStatus>('candidate');
  const [autosaveState, setAutosaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [linkCopied, setLinkCopied] = useState(false);
  const [deletingAssetId, setDeletingAssetId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!task) {
      return;
    }
    setNotes(task.notes ?? '');
    setDraftCaption(task.captionDraft ?? '');
    setFinalCaption(task.finalCaption ?? '');
    setStatus(task.status);
  }, [task]);

  useEffect(() => {
    if (!task) {
      return;
    }

    if (draftCaption === (task.captionDraft ?? '')) {
      return;
    }

    setAutosaveState('saving');
    const timeout = window.setTimeout(async () => {
      try {
        await patchTask.mutateAsync({ captionDraft: draftCaption });
        setAutosaveState('saved');
        window.setTimeout(() => setAutosaveState('idle'), 1000);
      } catch {
        setAutosaveState('idle');
      }
    }, 700);

    return () => window.clearTimeout(timeout);
  }, [draftCaption, patchTask, task]);

  const assignedUsersLabel = useMemo(() => {
    const designer = detailQuery.data?.assignedUsers.designer?.fullName ?? '-';
    const copywriter = detailQuery.data?.assignedUsers.copywriter?.fullName ?? '-';
    return { designer, copywriter };
  }, [detailQuery.data?.assignedUsers.copywriter?.fullName, detailQuery.data?.assignedUsers.designer?.fullName]);

  if (detailQuery.isLoading) {
    return <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">Loading task...</div>;
  }

  if (detailQuery.isError || !task) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {detailQuery.error instanceof Error ? detailQuery.error.message : 'Task not found.'}
      </div>
    );
  }

  const taskId = task._id ?? id;
  const handleCopyTaskLink = async () => {
    const url = `${window.location.origin}/content-tasks/${taskId}`;
    await navigator.clipboard.writeText(url);
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1200);
  };

  const handleDeleteAsset = async (assetId: string) => {
    try {
      setDeletingAssetId(assetId);
      await deleteAsset.mutateAsync(assetId);
    } finally {
      setDeletingAssetId((current) => (current === assetId ? undefined : current));
    }
  };

  const handleDeleteAllAssets = async () => {
    if (assets.length === 0) {
      return;
    }
    const confirmed = window.confirm('Delete all gallery assets for this task?');
    if (!confirmed) {
      return;
    }
    for (const asset of assets) {
      // Sequential deletion keeps UI state predictable and avoids API races.
      // eslint-disable-next-line no-await-in-loop
      await handleDeleteAsset(asset._id);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Content Task {taskId}</h1>
          <p className="text-sm text-slate-600">
            Property {task.propertyCode} · Status {task.status}
          </p>
          {patchTask.isPending ? <p className="text-xs text-slate-500">Saving changes...</p> : null}
        </div>
        <button
          type="button"
          onClick={() => void handleCopyTaskLink()}
          className="rounded-md bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-700"
        >
          {linkCopied ? 'Task Link Copied' : 'Copy Task Link'}
        </button>
      </div>

      <div className="space-y-4">
        <SectionCard title="Listing Info">
          <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
            <p>
              <span className="font-medium text-slate-900">Property Code:</span> {task.propertyCode}
            </p>
            <p>
              <span className="font-medium text-slate-900">Location:</span> {listing?.location ?? '-'}
            </p>
            <p className="sm:col-span-2">
              <span className="font-medium text-slate-900">Title:</span> {listing?.title ?? task.title ?? '-'}
            </p>
            <p>
              <span className="font-medium text-slate-900">Price:</span>{' '}
              {typeof listing?.price === 'number' ? `${listing.price.toLocaleString()} €` : '-'}
            </p>
            <p className="sm:col-span-2">
              <span className="font-medium text-slate-900">Source Link:</span>{' '}
              {listing?.url ? (
                <a href={listing.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                  Open listing
                </a>
              ) : (
                '-'
              )}
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title="Task Settings"
          action={
            <button
              type="button"
              onClick={() => patchTask.mutate({ status })}
              disabled={patchTask.isPending}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
            >
              Save Status
            </button>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-medium text-slate-900">Designer:</span> {assignedUsersLabel.designer}
              </p>
              <p>
                <span className="font-medium text-slate-900">Copywriter:</span> {assignedUsersLabel.copywriter}
              </p>
            </div>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as ContentTaskStatus)}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </SectionCard>

        <SectionCard
          title="Notes"
          action={
            <button
              type="button"
              onClick={() => patchTask.mutate({ notes })}
              disabled={patchTask.isPending}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
            >
              Save Notes
            </button>
          }
        >
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
            placeholder="Add production notes for designers/copywriters..."
          />
        </SectionCard>

        <SectionCard title="Asset Upload">
          <AssetDropzone isUploading={uploadAssets.isPending} onUpload={(files) => uploadAssets.mutate(files)} />
        </SectionCard>

        <SectionCard
          title="Gallery Preview"
          action={
            assets.length > 0 ? (
              <button
                type="button"
                onClick={() => void handleDeleteAllAssets()}
                disabled={deleteAsset.isPending}
                className="rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Delete All
              </button>
            ) : undefined
          }
        >
          <AssetGallery
            assets={assets}
            deletingAssetId={deletingAssetId}
            onDelete={(assetId) => void handleDeleteAsset(assetId)}
          />
        </SectionCard>

        <SectionCard title="Draft Caption Editor">
          <textarea
            value={draftCaption}
            onChange={(event) => setDraftCaption(event.target.value)}
            rows={6}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
            placeholder="Write draft caption..."
          />
          <p className="mt-2 text-xs text-slate-500">
            Autosave: {autosaveState === 'saving' ? 'saving...' : autosaveState === 'saved' ? 'saved' : 'idle'}
          </p>
        </SectionCard>

        <SectionCard
          title="Final Caption"
          action={
            <button
              type="button"
              onClick={() => patchTask.mutate({ finalCaption })}
              disabled={patchTask.isPending}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
            >
              Save Final Caption
            </button>
          }
        >
          <textarea
            value={finalCaption}
            onChange={(event) => setFinalCaption(event.target.value)}
            rows={5}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
            placeholder="Final approved caption..."
          />
        </SectionCard>

        <SectionCard title="Activity Timeline">
          <ActivityTimeline activities={activities} />
        </SectionCard>
      </div>

      {patchTask.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {patchTask.error instanceof Error ? patchTask.error.message : 'Failed to update task.'}
        </div>
      ) : null}

      {uploadAssets.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {uploadAssets.error instanceof Error ? uploadAssets.error.message : 'Failed to upload files.'}
        </div>
      ) : null}

      {deleteAsset.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {deleteAsset.error instanceof Error ? deleteAsset.error.message : 'Failed to delete asset.'}
        </div>
      ) : null}
    </section>
  );
}
