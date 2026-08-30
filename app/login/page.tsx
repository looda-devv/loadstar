"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import FormError from "@/components/ui/FormError";
import PasswordInput from "@/components/ui/PasswordInput";
import Spinner from "@/components/ui/Spinner";

/**
 * Only same-origin paths are honoured, so a crafted ?callbackUrl= can't turn
 * the login page into an open redirect. Protocol-relative "//evil.com" is
 * rejected along with anything absolute.
 */
function safeCallback(raw: string | null) {
  if (!raw) return "/dashboard";
  try {
    const path = raw.startsWith("http") ? new URL(raw).pathname + new URL(raw).search : raw;
    if (path.startsWith("/") && !path.startsWith("//")) return path;
  } catch {
    /* fall through to the default */
  }
  return "/dashboard";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallback(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", { email, password, redirect: false });
      if (res?.error) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Password
        </label>
        <PasswordInput value={password} onChange={setPassword} />
      </div>

      {error && <FormError message={error} />}

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading && <Spinner />}
        {loading ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Log in"
      subtitle="Pick up where your last outage left off."
      footer={
        <>
          No account?{" "}
          <Link
            href="/register"
            className="font-medium text-signal transition-colors hover:text-signal-bright hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="skeleton h-48 w-full" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
