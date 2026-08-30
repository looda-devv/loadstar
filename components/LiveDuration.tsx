"use client";

import { useEffect, useState } from "react";
import { formatDuration, hoursBetween } from "@/lib/utils";

/**
 * The signature LCD readout. For an ongoing outage the server and the client
 * necessarily compute "now" a moment apart, so the first paint is marked
 * suppressHydrationWarning and immediately corrected on mount — otherwise React
 * logs a hydration mismatch on every dashboard load.
 */
export default function LiveDuration({
  startTime,
  endTime,
  className,
  showGhost = true,
}: {
  startTime: string;
  endTime?: string | null;
  className?: string;
  showGhost?: boolean;
}) {
  const [hours, setHours] = useState(() => hoursBetween(startTime, endTime));

  useEffect(() => {
    // Correct the server-rendered value the instant we're on the client.
    setHours(hoursBetween(startTime, endTime));
    if (endTime) return;

    const interval = setInterval(() => setHours(hoursBetween(startTime, null)), 1000);
    return () => clearInterval(interval);
  }, [startTime, endTime]);

  const text = formatDuration(hours);
  const running = !endTime;

  return (
    <span className={`lcd-shell ${className || ""}`} suppressHydrationWarning>
      {/* Unlit seven-segment cells sitting behind the live digits. */}
      {showGhost && (
        <span className="lcd lcd-ghost" aria-hidden="true">
          88:88:88
        </span>
      )}
      <span className="lcd relative" aria-label={`Duration ${text}`}>
        {running
          ? text.split("").map((char, i) =>
              char === ":" ? (
                <span key={i} className="lcd-blink">
                  :
                </span>
              ) : (
                <span key={i}>{char}</span>
              )
            )
          : text}
      </span>
    </span>
  );
}
