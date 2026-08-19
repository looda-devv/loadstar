import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, hoursBetween } from "@/lib/utils";
import LiveDuration from "@/components/LiveDuration";

export default async function DashboardHome() {
  const session = await getServerSession(authOptions);
  const orgId = session!.user.orgId;

  const [ongoing, recentOutages, zones, assets] = await Promise.all([
    prisma.outageEvent.findFirst({ where: { orgId, endTime: null } }),
    prisma.outageEvent.findMany({
      where: { orgId, endTime: { not: null } },
      orderBy: { startTime: "desc" },
      take: 5,
    }),
    prisma.criticalZone.findMany({ where: { orgId } }),
    prisma.powerAsset.findMany({ where: { orgId } }),
  ]);

  const now = Date.now();
  const monthStart = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const thisMonthOutages = await prisma.outageEvent.findMany({
    where: { orgId, startTime: { gte: monthStart } },
  });
  const totalHoursThisMonth = thisMonthOutages.reduce(
    (sum, o) => sum + hoursBetween(o.startTime, o.endTime),
    0
  );

  const zonesAtRisk = ongoing
    ? zones.filter((z) => hoursBetween(ongoing.startTime) >= z.maxSafeOutageHours)
    : [];
  const faultyAssets = assets.filter((a) => a.status === "faulty" || a.status === "offline");

  const stats = [
    { label: "Outage Hours (30d)", value: totalHoursThisMonth.toFixed(1) },
    { label: "Critical Zones", value: zones.length },
    { label: "Power Assets", value: assets.length },
    { label: "Assets Needing Attention", value: faultyAssets.length },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Overview</h1>
        <p className="text-sm text-mist-dim mt-1">Your power situation, right now.</p>
      </div>

      {ongoing ? (
        <div className="panel p-6 border-live">
          <div className="flex items-center justify-between">
            <div>
              <span className="flex items-center gap-2">
                <span className="status-dot out" />
                <span className="text-live text-sm font-semibold uppercase tracking-wide">Power is out</span>
              </span>
              <p className="text-xs font-mono text-mist-faint mt-1">
                since {formatDateTime(ongoing.startTime)} · {ongoing.cause.replace("_", " ")}
                {ongoing.stage ? ` · stage ${ongoing.stage}` : ""}
              </p>
            </div>
            <LiveDuration startTime={ongoing.startTime.toISOString()} className="text-live text-4xl" />
          </div>
          {zonesAtRisk.length > 0 && (
            <p className="mt-4 text-sm text-live">
              {zonesAtRisk.map((z) => z.name).join(", ")} {zonesAtRisk.length === 1 ? "has" : "have"} exceeded their
              safe outage threshold.
            </p>
          )}
          <Link href={`/dashboard/outages/${ongoing.id}`} className="btn-ghost mt-3 inline-block">
            Manage this outage →
          </Link>
        </div>
      ) : (
        <div className="panel p-6 border-online">
          <span className="flex items-center gap-2">
            <span className="status-dot online" />
            <span className="text-online text-sm font-semibold uppercase tracking-wide">Grid is up</span>
          </span>
          <p className="text-sm text-mist-dim mt-2">No outage currently in progress.</p>
          <Link href="/dashboard/outages" className="btn-ghost mt-3 inline-block">
            Log an outage →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="panel p-4">
            <p className="text-xs uppercase tracking-wide text-mist-faint">{s.label}</p>
            <p className="text-3xl font-display font-bold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="panel p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold tracking-wide text-lg">Recent Outages</h2>
          <Link href="/dashboard/outages" className="btn-ghost">View all</Link>
        </div>
        {recentOutages.length === 0 ? (
          <p className="text-sm text-mist-dim">No closed outages logged yet.</p>
        ) : (
          <ul className="space-y-2 font-mono text-sm">
            {recentOutages.map((o) => (
              <li key={o.id} className="flex items-center justify-between border-b border-grid-line pb-2">
                <span>
                  {o.cause.replace("_", " ")}
                  {o.stage ? ` · stage ${o.stage}` : ""} — {formatDateTime(o.startTime)}
                </span>
                <span className="text-mist-faint">{hoursBetween(o.startTime, o.endTime).toFixed(1)}h</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {faultyAssets.length > 0 && (
        <div className="panel p-5 border-live">
          <h2 className="font-display font-bold tracking-wide text-lg text-live">Power Assets Need Attention</h2>
          <p className="text-sm text-mist-dim mt-1">{faultyAssets.map((a) => a.name).join(", ")}</p>
          <Link href="/dashboard/assets" className="btn-ghost mt-2 inline-block">Manage power assets →</Link>
        </div>
      )}
    </div>
  );
}
