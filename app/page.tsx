import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  const features = [
    { title: "Critical Zone Registry", desc: "Define the parts of your operation that need power priority — cold rooms, incubators, irrigation — with a safe outage threshold for each." },
    { title: "Outage Logging", desc: "Log load shedding, faults, or planned maintenance with a live running duration, so you always know how long the power has been out." },
    { title: "Zone Impact Tracking", desc: "Record exactly which zones exceeded their safe threshold in each outage, with estimated losses, for insurance or planning." },
    { title: "Backup Power Assets", desc: "Track generators, solar, and battery systems with status and a fuel usage/refuel log." },
    { title: "Audit-Ready Reports", desc: "Export the outage log, zone impact history, and power asset register as CSV." },
    { title: "Multi-user Access", desc: "Your whole team logs in under one account with shared, real-time records." },
  ];

  return (
    <main className="min-h-screen">
      <nav className="border-b border-grid-line">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-signal flex items-center justify-center text-grid font-display font-bold text-lg">
              L
            </div>
            <span className="font-display font-bold text-lg tracking-wide">LOADSTAR</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary">Log in</Link>
            <Link href="/register" className="btn-primary">Get started</Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 pt-20 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="eyebrow mb-4">Load Shedding & Power Resilience</p>
          <h1 className="text-5xl font-display font-bold tracking-tight leading-[1.05]">
            Know exactly what the power is costing you.
          </h1>
          <p className="mt-5 text-lg text-mist-dim max-w-lg">
            Loadstar helps South African farms track outages as they happen, protect the zones
            that matter most, and keep backup power ready — so you can prove the losses, not
            just guess at them.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <Link href="/register" className="btn-primary px-6 py-3 text-base">Start free</Link>
            <Link href="/login" className="btn-secondary px-6 py-3 text-base">I have an account</Link>
          </div>
        </div>

        <div className="panel p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="eyebrow">Outage Demo</span>
            <span className="flex items-center gap-2">
              <span className="status-dot out" />
              <span className="text-live text-xs font-semibold uppercase">Power out</span>
            </span>
          </div>
          <p className="lcd text-live text-5xl">02:14:37</p>
          <p className="text-xs text-mist-faint mt-1 font-mono">elapsed since 14:02</p>

          <div className="mt-6 flex items-center justify-between">
            <span className="text-xs uppercase tracking-wide text-mist-dim">Stage</span>
            <div className="stage-bars">
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i} className={`stage-bar ${i < 4 ? "filled" : ""}`} style={{ height: `${8 + i * 2}px` }} />
              ))}
            </div>
            <span className="font-mono text-signal text-sm">4 of 8</span>
          </div>

          <div className="mt-5 border-t border-grid-line pt-4 space-y-2 text-sm font-mono">
            <div className="flex justify-between">
              <span className="text-mist-dim">Cold Room</span>
              <span className="text-live">exceeds 2h limit</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mist-dim">Incubator Shed</span>
              <span className="text-signal">1h left of margin</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mist-dim">Office & Packhouse</span>
              <span className="text-online">no risk</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="panel p-6">
              <h3 className="font-display font-bold text-lg tracking-wide">{f.title}</h3>
              <p className="mt-2 text-sm text-mist-dim">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-grid-line py-8 text-center text-sm font-mono text-mist-faint">
        © {new Date().getFullYear()} LOADSTAR — built for farms navigating an unreliable grid.
      </footer>
    </main>
  );
}
