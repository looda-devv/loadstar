import Link from "next/link";

/** Shared frame for the login and register pages. */
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="aurora" />

      <div className="w-full max-w-sm">
        <div className="mb-6 animate-fade-up text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-signal font-display text-lg font-bold text-grid">
              L
            </span>
            <span className="font-display text-lg font-bold tracking-wide">LOADSTAR</span>
          </Link>
        </div>

        <div className="panel animate-scale-in p-6 shadow-lift sm:p-7" style={{ animationDelay: "80ms" }}>
          <h1 className="font-display text-xl font-bold tracking-wide">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-mist-dim">{subtitle}</p>}
          <div className="mt-5">{children}</div>
          <p className="mt-5 text-center text-sm text-mist-dim">{footer}</p>
        </div>
      </div>
    </main>
  );
}
