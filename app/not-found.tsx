import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 text-center">
      <div className="aurora" />
      <div className="animate-fade-up">
        <p className="lcd text-6xl text-signal sm:text-7xl">404</p>
        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">Nothing on this circuit.</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-mist-dim">
          The page you were looking for doesn&apos;t exist, or it moved.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard" className="btn-primary">
            Go to dashboard
          </Link>
          <Link href="/" className="btn-secondary">
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
