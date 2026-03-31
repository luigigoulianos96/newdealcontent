import type { Listing } from '@newdeal/shared';

import { StatusBadge } from './StatusBadge';

interface ListingsTableProps {
  listings: Listing[];
  isCreatingTask: boolean;
  onCreateTask: (listing: Listing) => void;
}

function WebsiteStatusBadge({ isActive }: { isActive: boolean }) {
  if (isActive) {
    return (
      <span className="inline-flex max-w-full items-center rounded-full bg-sky-100 px-2 py-1 text-[11px] leading-tight text-sky-800 ring-1 ring-inset ring-sky-200">
        Posted on Website
      </span>
    );
  }

  return (
    <span className="inline-flex max-w-full items-center rounded-full bg-slate-100 px-2 py-1 text-[11px] leading-tight text-slate-700 ring-1 ring-inset ring-slate-200">
      Not on Website
    </span>
  );
}

function formatPrice(price?: number): string {
  if (typeof price !== 'number') {
    return '-';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(value?: string): string {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
}

export function ListingsTable({ listings, isCreatingTask, onCreateTask }: ListingsTableProps) {
  if (listings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        No listings found for current filters.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div>
        <table className="w-full table-fixed divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="w-[8%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Property Code
              </th>
              <th className="w-[22%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Title
              </th>
              <th className="w-[17%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Location
              </th>
              <th className="w-[7%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Price
              </th>
              <th className="w-[14%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Posted on Website
              </th>
              <th className="w-[14%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Posted on Instagram
              </th>
              <th className="w-[9%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Instagram Post Date
              </th>
              <th className="w-[9%] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {listings.map((listing) => (
              <tr key={listing.propertyCode} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-slate-900">
                  {listing.propertyCode}
                </td>
                <td className="px-3 py-3 text-sm leading-5 text-slate-800 break-words">{listing.title}</td>
                <td className="px-3 py-3 text-sm leading-5 text-slate-700 break-words">
                  {listing.location ?? '-'}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-sm text-slate-700">
                  {formatPrice(listing.price)}
                </td>
                <td className="px-3 py-3 text-sm">
                  <WebsiteStatusBadge isActive={listing.isActive} />
                </td>
                <td className="px-3 py-3 text-sm">
                  <StatusBadge status={listing.matchStatus} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-sm text-slate-700">
                  {formatDate(listing.lastInstagramPostAt)}
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onCreateTask(listing)}
                    disabled={isCreatingTask}
                    className="inline-block max-w-full rounded-lg bg-slate-900 px-2 py-1.5 text-[11px] font-medium leading-tight text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Create Content Task
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
