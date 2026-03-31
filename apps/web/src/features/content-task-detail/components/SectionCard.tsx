import type { PropsWithChildren, ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  action?: ReactNode;
}

export function SectionCard({ title, action, children }: PropsWithChildren<SectionCardProps>) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
