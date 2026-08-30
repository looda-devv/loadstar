export function formatDate(d: string | Date) {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-ZA", { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(d: string | Date) {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("en-ZA", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** Hours between two timestamps (end defaults to now if omitted, for ongoing outages) */
export function hoursBetween(start: string | Date, end?: string | Date | null) {
  const s = typeof start === "string" ? new Date(start) : start;
  const e = end ? (typeof end === "string" ? new Date(end) : end) : new Date();
  return Math.max(0, (e.getTime() - s.getTime()) / (1000 * 60 * 60));
}

/** HH:MM:SS style duration string for the live LCD readout */
export function formatDuration(hours: number) {
  const totalSeconds = Math.floor(hours * 3600);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

/** Compact human duration for list rows — "3h 20m", "45m". */
export function formatHoursShort(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** "2 hours ago", "yesterday" — friendlier than a full timestamp in a list. */
export function relativeTime(d: string | Date) {
  const date = typeof d === "string" ? new Date(d) : d;
  const seconds = (Date.now() - date.getTime()) / 1000;

  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  for (const [unit, secondsPerUnit] of units) {
    if (Math.abs(seconds) >= secondsPerUnit) {
      return rtf.format(-Math.round(seconds / secondsPerUnit), unit);
    }
  }
  return "just now";
}

export function formatRand(amount: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Turn a stored enum value like "planned_maintenance" into "Planned maintenance". */
export function humanize(value: string) {
  const spaced = value.replace(/_/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * `datetime-local` inputs read and write *local* wall-clock time. toISOString()
 * returns UTC, so using it as a default value silently back-dated every new
 * outage by the timezone offset (two hours in South Africa).
 */
export function toDateTimeLocalValue(d: Date = new Date()) {
  const offsetMs = d.getTimezoneOffset() * 60 * 1000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

/** Same local-time correction, for plain `date` inputs. */
export function toDateInputValue(d: Date = new Date()) {
  return toDateTimeLocalValue(d).slice(0, 10);
}

/**
 * Parse a `YYYY-MM-DD` input value as local midnight. `new Date("2026-08-30")`
 * is specified to parse as *UTC* midnight, which lands on the previous calendar
 * day for anyone west of Greenwich — a fuel log dated today would save as
 * yesterday.
 */
export function fromDateInputValue(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Day-granularity label for date-only records, where "12 hours ago" reads wrong. */
export function formatDay(d: string | Date) {
  const date = typeof d === "string" ? new Date(d) : d;

  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dayDiff = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);

  if (dayDiff === 0) return "today";
  if (dayDiff === 1) return "yesterday";
  if (dayDiff > 1 && dayDiff < 7) return `${dayDiff} days ago`;
  return formatDate(date);
}

export function toCSV(rows: Record<string, any>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (val: any) => {
    const s = val === null || val === undefined ? "" : String(val);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escape(row[h])).join(","));
  }
  return lines.join("\n");
}

/**
 * Outage hours attributed to each of the last `days` calendar days. Outages are
 * clipped to day boundaries rather than counted against their start date, so a
 * single overnight outage shows up on both days it actually spanned.
 */
export function dailyOutageHours(
  outages: { startTime: Date | string; endTime: Date | string | null }[],
  days = 14
) {
  const now = new Date();
  const buckets: { label: string; fullLabel: string; hours: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    dayStart.setDate(dayStart.getDate() - i);

    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    let hours = 0;
    for (const outage of outages) {
      const start = new Date(outage.startTime).getTime();
      const end = outage.endTime ? new Date(outage.endTime).getTime() : now.getTime();
      const overlap = Math.min(end, dayEnd.getTime()) - Math.max(start, dayStart.getTime());
      if (overlap > 0) hours += overlap / 3600000;
    }

    buckets.push({
      label: String(dayStart.getDate()),
      fullLabel: dayStart.toLocaleDateString("en-ZA", { day: "numeric", month: "short" }),
      hours: Math.round(hours * 100) / 100,
    });
  }

  return buckets;
}
