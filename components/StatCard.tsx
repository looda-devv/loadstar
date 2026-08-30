"use client";

import { useEffect, useRef, useState } from "react";

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Stat tile whose number counts up from zero on mount. The initial render uses
 * the final value so hydration matches the server HTML; the animation only
 * starts afterwards, and is skipped entirely for reduced-motion users.
 */
export default function StatCard({
  label,
  value,
  decimals = 0,
  suffix = "",
  tone = "default",
  icon,
  delay = 0,
}: {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  tone?: "default" | "live" | "online" | "signal";
  icon?: React.ReactNode;
  delay?: number;
}) {
  const [display, setDisplay] = useState(value);
  const frame = useRef<number>();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    const duration = 900;
    // The clock starts on the first real frame, and the value is only reset to
    // zero from inside that frame. In a background tab rAF never fires, so the
    // card keeps showing the correct number instead of a stuck 0.
    let start: number | null = null;

    const tick = (now: number) => {
      if (start === null) start = now + delay;
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      setDisplay(value * easeOut(progress));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [value, delay]);

  const toneClass = {
    default: "text-mist",
    live: "text-live",
    online: "text-online",
    signal: "text-signal",
  }[tone];

  return (
    <div className="panel panel-interactive group animate-fade-up overflow-hidden p-4" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs uppercase tracking-wide text-mist-faint">{label}</p>
        {icon && <span className="text-mist-faint transition-colors duration-300 group-hover:text-signal">{icon}</span>}
      </div>
      <p className={`mt-1 font-display text-3xl font-bold tabular-nums ${toneClass}`}>
        {display.toFixed(decimals)}
        {suffix && <span className="ml-0.5 text-lg text-mist-faint">{suffix}</span>}
      </p>
    </div>
  );
}
