"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Root error boundary. Without this a thrown render error showed Next's default
 * grey screen, which doesn't match the app and offers no way back.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 text-center">
      <div className="aurora" />
      <div className="panel max-w-md animate-scale-in p-8">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-live/40 bg-live/10 text-live">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 9v5m0 3.5v.5M10.3 3.9L2.4 17.1A1.9 1.9 0 004 20h16a1.9 1.9 0 001.6-2.9L13.7 3.9a1.9 1.9 0 00-3.4 0z" />
          </svg>
        </span>
        <h1 className="font-display text-xl font-bold tracking-tight">Something tripped.</h1>
        <p className="mt-2 text-sm text-mist-dim">
          An unexpected error stopped this page from loading. Your data is safe.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-mist-faint">reference: {error.digest}</p>
        )}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/dashboard" className="btn-secondary">
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
