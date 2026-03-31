import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useContentTasks } from '../features/dashboard/hooks';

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
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getTaskId(task: { _id?: string; id?: string }): string | undefined {
  return task._id ?? task.id;
}

export function StatusPage() {
  const [copiedTaskId, setCopiedTaskId] = useState<string | null>(null);
  const tasksQuery = useContentTasks({ limit: 500 });

  const items = useMemo(
    () => (tasksQuery.data?.items ?? []).filter((task) => task.status !== 'published'),
    [tasksQuery.data?.items],
  );

  const handleCopyLink = async (taskId: string) => {
    const taskUrl = `${window.location.origin}/content-tasks/${taskId}`;
    await navigator.clipboard.writeText(taskUrl);
    setCopiedTaskId(taskId);
    window.setTimeout(() => setCopiedTaskId((current) => (current === taskId ? null : current)), 1200);
  };

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Open Content Tasks</h1>
        <p className="text-sm text-slate-600">
          Tasks created and currently not published. Share links directly with designers/copywriters.
        </p>
      </div>

      {tasksQuery.isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Loading tasks...
        </div>
      ) : null}

      {tasksQuery.isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {tasksQuery.error instanceof Error ? tasksQuery.error.message : 'Failed to load content tasks.'}
        </div>
      ) : null}

      {!tasksQuery.isLoading && !tasksQuery.isError ? (
        items.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Property Code
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Updated
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((task) => {
                  const taskId = getTaskId(task);
                  return (
                    <tr key={taskId ?? `${task.propertyCode}-${task.updatedAt}`}>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{task.propertyCode}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{task.status}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{formatDate(task.updatedAt)}</td>
                      <td className="px-4 py-3 text-right">
                        {taskId ? (
                          <div className="flex justify-end gap-2">
                            <Link
                              to={`/content-tasks/${taskId}`}
                              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              Open
                            </Link>
                            <button
                              type="button"
                              onClick={() => void handleCopyLink(taskId)}
                              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                            >
                              {copiedTaskId === taskId ? 'Copied' : 'Copy Link'}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">No link</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            No open tasks. Everything is published.
          </div>
        )
      ) : null}
    </section>
  );
}
