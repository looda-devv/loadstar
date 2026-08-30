/** Consistent page title block, with an optional action slot on the right. */
export default function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-mist-dim">{subtitle}</p>}
      </div>
      {action && (
        <div className="animate-fade-up shrink-0" style={{ animationDelay: "80ms" }}>
          {action}
        </div>
      )}
    </div>
  );
}
