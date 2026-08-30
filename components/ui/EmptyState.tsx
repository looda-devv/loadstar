/** Consistent empty state: an icon, a line of guidance, and an optional action. */
export default function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="panel animate-fade-up p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-grid-line bg-grid-raised text-mist-faint">
        {icon}
      </div>
      <h3 className="font-display text-lg font-bold tracking-wide">{title}</h3>
      {body && <p className="mx-auto mt-2 max-w-sm text-sm text-mist-dim">{body}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
