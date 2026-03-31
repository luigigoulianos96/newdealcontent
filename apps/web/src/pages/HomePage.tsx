import type { ListingMatchStatus } from '@newdeal/shared';

const statuses: ListingMatchStatus[] = [
  'never_posted',
  'needs_repost',
  'recently_posted',
];

export function HomePage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Real Estate Content Workflow</h1>
      <p className="text-slate-600">
        Frontend scaffold is ready. Listing-to-Instagram matching and workflow modules can be added
        incrementally.
      </p>

      <div className="rounded-lg border bg-white p-4">
        <h2 className="mb-2 text-lg font-semibold">Supported match statuses</h2>
        <ul className="list-disc space-y-1 pl-5 text-slate-700">
          {statuses.map((status) => (
            <li key={status}>{status}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
