import type { Listing } from '@newdeal/shared';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ListingsFilters, ListingsTable } from '../features/dashboard/components';
import {
  useCreateContentTask,
  useListings,
  useRunMatching,
  useSyncListings,
} from '../features/dashboard/hooks';

export function DashboardPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'all' | Listing['matchStatus']>('all');
  const [search, setSearch] = useState('');

  const listingsQuery = useListings({
    status,
    q: search,
  });
  const createTaskMutation = useCreateContentTask();
  const syncListingsMutation = useSyncListings();
  const runMatchingMutation = useRunMatching();

  const listings = useMemo(() => listingsQuery.data?.items ?? [], [listingsQuery.data?.items]);

  const handleCreateTask = async (listing: Listing) => {
    const created = await createTaskMutation.mutateAsync({
      propertyCode: listing.propertyCode,
      title: `${listing.propertyCode} - ${listing.title}`,
    });
    navigate(`/content-tasks/${created._id}`);
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Listings Dashboard</h1>
          <p className="text-sm text-slate-600">
            Track listing posting status and create content tasks.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => syncListingsMutation.mutate()}
            disabled={syncListingsMutation.isPending}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {syncListingsMutation.isPending ? 'Syncing...' : 'Sync Listings'}
          </button>
          <button
            type="button"
            onClick={() => runMatchingMutation.mutate()}
            disabled={runMatchingMutation.isPending}
            className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {runMatchingMutation.isPending ? 'Running...' : 'Run Instagram Matching'}
          </button>
          <div className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
            {listingsQuery.data?.count ?? 0} listings
          </div>
        </div>
      </div>

      <ListingsFilters
        status={status}
        q={search}
        onStatusChange={setStatus}
        onSearchChange={setSearch}
      />

      {listingsQuery.isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Loading listings...
        </div>
      ) : null}

      {listingsQuery.isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {listingsQuery.error instanceof Error
            ? listingsQuery.error.message
            : 'Failed to load listings.'}
        </div>
      ) : null}

      {!listingsQuery.isLoading && !listingsQuery.isError ? (
        <ListingsTable
          listings={listings}
          isCreatingTask={createTaskMutation.isPending}
          onCreateTask={handleCreateTask}
        />
      ) : null}

      {createTaskMutation.isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {createTaskMutation.error instanceof Error
            ? createTaskMutation.error.message
            : 'Failed to create content task.'}
        </div>
      ) : null}

      {createTaskMutation.isSuccess ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          Content task created successfully.
        </div>
      ) : null}

      {syncListingsMutation.isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {syncListingsMutation.error instanceof Error
            ? syncListingsMutation.error.message
            : 'Failed to sync listings.'}
        </div>
      ) : null}

      {syncListingsMutation.isSuccess ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          Listings synced: {syncListingsMutation.data.fetched} fetched ·{' '}
          {syncListingsMutation.data.pagesFetched} pages.
        </div>
      ) : null}

      {runMatchingMutation.isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {runMatchingMutation.error instanceof Error
            ? runMatchingMutation.error.message
            : 'Failed to run matching.'}
        </div>
      ) : null}

      {runMatchingMutation.isSuccess ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          Matching complete: {runMatchingMutation.data.recentlyPosted} recently posted ·{' '}
          {runMatchingMutation.data.neverPosted} never posted ·{' '}
          {runMatchingMutation.data.needsRepost} needs repost.
        </div>
      ) : null}
    </section>
  );
}
