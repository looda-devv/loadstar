"use client";

import { useState } from "react";

export type ChartPoint = { label: string; hours: number; fullLabel: string };

/**
 * Outage hours per day for the last two weeks. Hand-rolled SVG rather than a
 * charting dependency — it's one series of bars, and this keeps the bundle and
 * the theming under our own control.
 */
export default function OutageChart({ data }: { data: ChartPoint[] }) {
  const [hovered, setHovered] = useState<number | null>(null);

  const max = Math.max(...data.map((d) => d.hours), 1);
  const hasData = data.some((d) => d.hours > 0);

  return (
    <div>
      <div className="flex h-32 items-end gap-1.5" role="img" aria-label="Outage hours per day over the last 14 days">
        {data.map((point, i) => {
          const heightPct = point.hours > 0 ? Math.max(4, (point.hours / max) * 100) : 2;
          const active = hovered === i;

          return (
            <div
              key={point.fullLabel}
              className="group relative flex h-full flex-1 flex-col justify-end"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {active && point.hours > 0 && (
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 animate-scale-in whitespace-nowrap rounded-md border border-grid-line bg-grid-raised px-2 py-1 text-xs shadow-lift">
                  <span className="font-mono text-signal">{point.hours.toFixed(1)}h</span>
                  <span className="ml-1.5 text-mist-faint">{point.fullLabel}</span>
                </div>
              )}
              <div
                className={`w-full origin-bottom animate-bar-rise rounded-t-sm transition-colors duration-200 ${
                  point.hours > 0
                    ? active
                      ? "bg-signal-bright"
                      : "bg-signal/70"
                    : "bg-grid-line"
                }`}
                style={{ height: `${heightPct}%`, animationDelay: `${i * 35}ms` }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-1.5">
        {data.map((point, i) => (
          <span
            key={point.fullLabel}
            className={`flex-1 text-center font-mono text-[10px] transition-colors ${
              hovered === i ? "text-signal" : "text-mist-faint"
            }`}
          >
            {/* Only every other tick gets a label, or they collide on narrow screens. */}
            {i % 2 === 0 ? point.label : ""}
          </span>
        ))}
      </div>

      {!hasData && (
        <p className="mt-3 text-center text-xs text-mist-faint">No outages in the last 14 days.</p>
      )}
    </div>
  );
}
