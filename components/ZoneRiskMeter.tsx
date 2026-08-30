"use client";

import { useEffect, useState } from "react";
import { formatDuration, hoursBetween } from "@/lib/utils";

export type RiskZone = {
  id: string;
  name: string;
  maxSafeOutageHours: number;
  priority: string;
};

/**
 * Live burn-down of each zone's safe window during an ongoing outage. This is
 * the question the app is really there to answer — "which zone do I lose next,
 * and how long have I got?" — so it updates every second alongside the clock.
 */
export default function ZoneRiskMeter({
  zones,
  startTime,
  endTime,
}: {
  zones: RiskZone[];
  startTime: string;
  endTime?: string | null;
}) {
  const [elapsed, setElapsed] = useState(() => hoursBetween(startTime, endTime));

  useEffect(() => {
    setElapsed(hoursBetween(startTime, endTime));
    if (endTime) return;
    const interval = setInterval(() => setElapsed(hoursBetween(startTime, null)), 1000);
    return () => clearInterval(interval);
  }, [startTime, endTime]);

  if (zones.length === 0) return null;

  // Worst-off zones first: the one about to blow its threshold is the one to show.
  const ranked = [...zones].sort(
    (a, b) => elapsed / b.maxSafeOutageHours - elapsed / a.maxSafeOutageHours
  );

  return (
    <div className="space-y-3" suppressHydrationWarning>
      {ranked.map((zone, i) => {
        const ratio = zone.maxSafeOutageHours > 0 ? elapsed / zone.maxSafeOutageHours : 1;
        const pct = Math.min(100, ratio * 100);
        const breached = ratio >= 1;
        const warning = !breached && ratio >= 0.75;

        const barColor = breached ? "bg-live" : warning ? "bg-signal" : "bg-online";
        const textColor = breached ? "text-live" : warning ? "text-signal" : "text-online";
        const remaining = Math.max(0, zone.maxSafeOutageHours - elapsed);

        return (
          <div key={zone.id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate text-sm font-medium">{zone.name}</span>
                {breached && (
                  <span className="badge badge-live shrink-0 animate-pulse-live">breached</span>
                )}
              </span>
              <span className={`shrink-0 font-mono text-xs tabular-nums ${textColor}`}>
                {breached
                  ? `over by ${formatDuration(elapsed - zone.maxSafeOutageHours)}`
                  : `${formatDuration(remaining)} left`}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-grid-raised">
              <div
                className={`h-full rounded-full ${barColor} transition-[width] duration-1000 ease-linear`}
                style={{ width: `${pct}%`, boxShadow: "0 0 10px currentColor" }}
                role="progressbar"
                aria-valuenow={Math.round(pct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${zone.name} safe window used`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
