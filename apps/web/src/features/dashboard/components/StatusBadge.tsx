import type { ListingMatchStatus } from '@newdeal/shared';

const STATUS_LABELS: Record<ListingMatchStatus, string> = {
  never_posted: 'Not Posted on Instagram',
  needs_repost: 'Needs Instagram Repost',
  recently_posted: 'Posted on Instagram',
};

const STATUS_STYLES: Record<ListingMatchStatus, string> = {
  never_posted: 'bg-slate-100 text-slate-700 ring-slate-200',
  needs_repost: 'bg-amber-100 text-amber-800 ring-amber-200',
  recently_posted: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
};

interface StatusBadgeProps {
  status: ListingMatchStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex max-w-full items-center rounded-full px-2 py-1 text-[11px] leading-tight ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
