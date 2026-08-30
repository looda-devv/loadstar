import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import DemoPanel from "@/components/landing/DemoPanel";
import Reveal from "@/components/landing/Reveal";
import {
  IconBolt,
  IconClock,
  IconDownload,
  IconGenerator,
  IconShield,
  IconUsers,
  IconWarning,
} from "@/components/ui/Icons";

const features = [
  {
    Icon: IconShield,
    title: "Critical Zone Registry",
    desc: "Define the parts of your operation that need power priority — cold rooms, incubators, irrigation — with a safe outage threshold for each.",
  },
  {
    Icon: IconClock,
    title: "Outage Logging",
    desc: "Log load shedding, faults, or planned maintenance with a live running duration, so you always know how long the power has been out.",
  },
  {
    Icon: IconWarning,
    title: "Zone Impact Tracking",
    desc: "Record exactly which zones exceeded their safe threshold in each outage, with estimated losses, for insurance or planning.",
  },
  {
    Icon: IconGenerator,
    title: "Backup Power Assets",
    desc: "Track generators, solar, and battery systems with status and a fuel usage/refuel log.",
  },
  {
    Icon: IconDownload,
    title: "Audit-Ready Reports",
    desc: "Export the outage log, zone impact history, and power asset register as CSV.",
  },
  {
    Icon: IconUsers,
    title: "Multi-user Access",
    desc: "Your whole team logs in under one account with shared, real-time records.",
  },
];

const steps = [
  { n: "01", title: "Map your zones", desc: "List what needs power and how long each part can safely go without it." },
  { n: "02", title: "Start the clock", desc: "When the power goes, log it. The duration runs live until you close it out." },
  { n: "03", title: "Record the damage", desc: "Note which zones went past their limit and what it cost you, in rand." },
  { n: "04", title: "Export the proof", desc: "Pull a CSV for the insurer, the bank, or your own solar business case." },
];

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <div className="aurora" />

      <nav className="sticky top-0 z-30 border-b border-grid-line bg-grid/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-signal font-display text-lg font-bold text-grid">
              L
            </span>
            <span className="font-display text-lg font-bold tracking-wide">LOADSTAR</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="btn-secondary">
              Log in
            </Link>
            <Link href="/register" className="btn-primary">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:pt-20">
        <div>
          <p className="eyebrow mb-4 animate-fade-up">Load Shedding &amp; Power Resilience</p>
          <h1
            className="animate-fade-up text-balance font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            style={{ animationDelay: "60ms" }}
          >
            Know exactly what the power is{" "}
            <span className="relative whitespace-nowrap text-signal">
              costing you
              <span className="absolute inset-x-0 -bottom-1 h-1 rounded-full bg-signal/30" />
            </span>
            .
          </h1>
          <p
            className="mt-5 max-w-lg animate-fade-up text-base text-mist-dim sm:text-lg"
            style={{ animationDelay: "120ms" }}
          >
            Loadstar helps South African farms track outages as they happen, protect the zones
            that matter most, and keep backup power ready — so you can prove the losses, not
            just guess at them.
          </p>
          <div className="mt-8 flex animate-fade-up flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: "180ms" }}>
            <Link href="/register" className="btn-primary px-6 py-3 text-base">
              Start free
              <span className="arrow">→</span>
            </Link>
            <Link href="/login" className="btn-secondary px-6 py-3 text-base">
              I have an account
            </Link>
          </div>
          <p className="mt-4 animate-fade-up font-mono text-xs text-mist-faint" style={{ animationDelay: "240ms" }}>
            No card required · Your whole team on one account
          </p>
        </div>

        <DemoPanel />
      </section>

      {/* ---------- Cost ticker ---------- */}
      <section className="border-y border-grid-line bg-grid-panel/40 py-3">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <div className="flex shrink-0 animate-marquee gap-8 whitespace-nowrap pr-8 font-mono text-xs uppercase tracking-widest text-mist-faint">
            {/* Duplicated once so the loop is seamless at -50%. */}
            {Array.from({ length: 2 }).map((_, copy) => (
              <span key={copy} className="flex gap-8">
                <span>Cold room · 2h safe window</span>
                <span className="text-signal">Stage 4 · 4h30 per day</span>
                <span>Incubator shed · chicks at risk</span>
                <span className="text-live">R18 400 spoilage · logged</span>
                <span>Borehole pump · irrigation skipped</span>
                <span className="text-online">Generator · standby ready</span>
                <span>Packhouse · 8h safe window</span>
                <span className="text-signal">Diesel · 210 L this month</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <p className="eyebrow mb-3">Everything in one place</p>
          <h2 className="max-w-2xl text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Built for the way an outage actually unfolds.
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <Reveal key={feature.title} delay={i * 70}>
              <div className="panel panel-interactive group h-full p-6">
                <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-grid-line bg-grid-raised text-signal transition-all duration-300 group-hover:scale-110 group-hover:border-signal/50 group-hover:shadow-glow-signal">
                  <feature.Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold tracking-wide">{feature.title}</h3>
                <p className="mt-2 text-sm text-mist-dim">{feature.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="border-y border-grid-line bg-grid-panel/30">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal>
            <p className="eyebrow mb-3">How it works</p>
            <h2 className="max-w-2xl text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl">
              From &ldquo;the power is off again&rdquo; to a number you can act on.
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <Reveal key={step.n} delay={i * 90}>
                <div className="group relative h-full rounded-xl border border-grid-line bg-grid-panel/60 p-6 transition-colors duration-300 hover:border-signal/40">
                  <span className="font-mono text-3xl font-bold text-grid-line transition-colors duration-300 group-hover:text-signal/60">
                    {step.n}
                  </span>
                  <h3 className="mt-3 font-display font-bold tracking-wide">{step.title}</h3>
                  <p className="mt-2 text-sm text-mist-dim">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <div className="panel relative overflow-hidden p-8 text-center sm:p-12">
            <span className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-signal/10 blur-3xl" />
            <IconBolt className="mx-auto h-8 w-8 text-signal" />
            <h2 className="mt-4 text-balance font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Start logging your next outage in under five minutes.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-mist-dim">
              Set up your critical zones once. Every outage after that is one tap to start and
              one tap to close.
            </p>
            <Link href="/register" className="btn-primary mt-7 px-6 py-3 text-base">
              Create your account
              <span className="arrow">→</span>
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-grid-line py-8 text-center font-mono text-sm text-mist-faint">
        © {new Date().getFullYear()} LOADSTAR — built for farms navigating an unreliable grid.
      </footer>
    </main>
  );
}
