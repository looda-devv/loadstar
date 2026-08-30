"use client";

import { useEffect, useRef, useState } from "react";
import StageBars from "@/components/StageBars";
import { formatDuration } from "@/lib/utils";

const DEMO_START_HOURS = 2 + 14 / 60 + 37 / 3600;

const zones = [
  { name: "Cold Room", safeHours: 2 },
  { name: "Incubator Shed", safeHours: 3.25 },
  { name: "Office & Packhouse", safeHours: 8 },
];

/**
 * A miniature of the real product running on the marketing page: the same LCD
 * clock and the same zone burn-down bars, seeded mid-outage so a visitor sees
 * the thing working within a second of landing.
 */
export default function DemoPanel() {
  // First paint must match the server exactly, so start from a fixed value and
  // only begin ticking once we're mounted on the client.
  const [hours, setHours] = useState(DEMO_START_HOURS);
  const mountedAt = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    mountedAt.current = Date.now();
    const interval = setInterval(() => {
      const elapsedHours = (Date.now() - (mountedAt.current as number)) / 3600000;
      setHours(DEMO_START_HOURS + elapsedHours);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const text = formatDuration(hours);

  return (
    <div className="panel animate-scale-in p-5 shadow-lift sm:p-6" style={{ animationDelay: "200ms" }}>
      <div className="mb-4 flex items-center justify-between">
        <span className="eyebrow">Live Outage</span>
        <span className="badge badge-live">
          <span className="status-dot out" />
          Power out
        </span>
      </div>

      <p className="lcd text-4xl text-live sm:text-5xl" suppressHydrationWarning>
        {text.split("").map((char, i) =>
          char === ":" ? (
            <span key={i} className="lcd-blink">
              :
            </span>
          ) : (
            <span key={i}>{char}</span>
          )
        )}
      </p>
      <p className="mt-1 font-mono text-xs text-mist-faint">elapsed since 14:02 · load shedding</p>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-mist-dim">Stage</span>
        <StageBars stage={4} />
        <span className="font-mono text-sm text-signal">4 of 8</span>
      </div>

      <div className="mt-5 space-y-3 border-t border-grid-line pt-4">
        {zones.map((zone, i) => {
          const ratio = hours / zone.safeHours;
          const pct = Math.min(100, ratio * 100);
          const breached = ratio >= 1;
          const warning = !breached && ratio >= 0.75;

          return (
            <div key={zone.name}>
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-sm text-mist-dim">{zone.name}</span>
                <span
                  className={`font-mono text-xs ${
                    breached ? "text-live" : warning ? "text-signal" : "text-online"
                  }`}
                  suppressHydrationWarning
                >
                  {breached
                    ? `over by ${formatDuration(hours - zone.safeHours)}`
                    : `${formatDuration(zone.safeHours - hours)} left`}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-grid-raised">
                <div
                  className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
                    breached ? "bg-live" : warning ? "bg-signal" : "bg-online"
                  }`}
                  style={{ width: `${pct}%`, boxShadow: "0 0 10px currentColor", animationDelay: `${i * 80}ms` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
