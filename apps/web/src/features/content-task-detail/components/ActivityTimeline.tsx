interface ActivityItem {
  _id?: string;
  id?: string;
  type: string;
  message: string;
  createdAt: string;
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  if (activities.length === 0) {
    return <p className="text-sm text-slate-500">No activity yet.</p>;
  }

  const ordered = [...activities].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <ul className="space-y-3">
      {ordered.map((activity) => (
        <li
          key={activity._id ?? activity.id ?? `${activity.type}-${activity.createdAt}`}
          className="rounded-lg border border-slate-200 bg-slate-50 p-3"
        >
          <p className="text-sm font-medium text-slate-800">{activity.message}</p>
          <p className="mt-1 text-xs text-slate-500">{new Date(activity.createdAt).toLocaleString()}</p>
        </li>
      ))}
    </ul>
  );
}
