import type { ListingMatchStatus } from '@newdeal/shared';

interface ListingsFiltersProps {
  status: ListingMatchStatus | 'all';
  q: string;
  onStatusChange: (status: ListingMatchStatus | 'all') => void;
  onSearchChange: (value: string) => void;
}

const FILTERS: Array<{ label: string; value: ListingMatchStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Not Posted on Instagram', value: 'never_posted' },
  { label: 'Needs Instagram Repost', value: 'needs_repost' },
  { label: 'Posted on Instagram', value: 'recently_posted' },
];

export function ListingsFilters({
  status,
  q,
  onStatusChange,
  onSearchChange,
}: ListingsFiltersProps) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <label htmlFor="listing-search" className="mb-1 block text-sm font-medium text-slate-700">
          Search
        </label>
        <input
          id="listing-search"
          value={q}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by property code, title, or location"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = status === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => onStatusChange(filter.value)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
