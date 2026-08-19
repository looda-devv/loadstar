"use client";

import { useEffect, useState } from "react";
import { formatDuration, hoursBetween } from "@/lib/utils";

export default function LiveDuration({
  startTime,
  endTime,
  className,
}: {
  startTime: string;
  endTime?: string | null;
  className?: string;
}) {
  const [hours, setHours] = useState(() => hoursBetween(startTime, endTime));

  useEffect(() => {
    if (endTime) {
      setHours(hoursBetween(startTime, endTime));
      return;
    }
    const interval = setInterval(() => {
      setHours(hoursBetween(startTime, null));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, endTime]);

  return <span className={`lcd ${className || ""}`}>{formatDuration(hours)}</span>;
}
