import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  dailyOutageHours,
  formatDateTime,
  formatHoursShort,
  formatRand,
  hoursBetween,
  humanize,
  relativeTime,
} from "@/lib/utils";
import LiveDuration from "@/components/LiveDuration";
import OutageChart from "@/components/OutageChart";
import StageBars from "@/components/StageBars";
import StatCard from "@/components/StatCard";
import ZoneRiskMeter from "@/components/ZoneRiskMeter";
import EmptyState from "@/components/ui/EmptyState";
import { IconBolt, IconClock, IconGenerator, IconShield, IconWarning } from "@/components/ui/Icons";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default async function DashboardHome() {
  const session = await getServerSession(authOptions);
  const orgId = session!.user.orgId;

  const monthStart = new Date(Date.now() - THIRTY_DAYS_MS);

  const [ongoing, recentOutages, zones, assets, windowOutages, recentImpacts] = await Promise.all([
    prisma.outageEvent.findFirst({ where: { orgId, endTime: null } }),
    prisma.outageEvent.findMany({
      where: { orgId, endTime: { not: null } },
      orderBy: { startTime: "desc" },
      take: 5,
    }),
    prisma.criticalZone.findMany({ where: { orgId }, orderBy: { maxSafeOutageHours: "asc" } }),
    prisma.powerAsset.findMany({ where: { orgId } }),
    // Anything that overlaps the window at all, including an outage that began before it.
    prisma.outageEvent.findMany({
      where: { orgId, OR: [{ endTime: null }, { endTime: { gte: monthStart } }] },
      orderBy: { startTime: "asc" },
    }),
    prisma.zoneImpact.findMany({
      where: { criticalZone: { orgId }, outageEvent: { startTime: { gte: monthStart } } },
      select: { estimatedLoss: true },
    }),
  ]);

  // Clip each outage to the 30-day window so a long-running one isn't over-counted.
  const totalHoursThisMonth = windowOutages.reduce((sum, outage) => {
    const start = Math.max(outage.startTime.getTime(), monthStart.getTime());
    const end = outage.endTime ? outage.endTime.getTime() : Date.now();
    return sum + Math.max(0, (end - start) / 3600000);
  }, 0);

  const totalLoss = recentImpacts.reduce((sum, impact) => sum + (impact.estimatedLoss ?? 0), 0);
  const chartData = dailyOutageHours(windowOutages, 14);

  const zonesAtRisk = ongoing
    ? zones.filter((zone) => hoursBetween(ongoing.startTime) >= zone.maxSafeOutageHours)
    : [];
  const faultyAssets = assets.filter((a) => a.status === "faulty" || a.status === "offline");
  const readyAssets = assets.filter((a) => a.status === "standby" || a.status === "running");

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Overview</h1>
        <p className="mt-1 text-sm text-mist-dim">Your power situation, right now.</p>
      </div>

      {/* ---------- Live status ---------- */}
      {ongoing ? (
        <section
          className="panel panel-live animate-fade-up overflow-hidden p-5 motion-safe:animate-glow-breathe sm:p-6"
          style={{ animationDelay: "60ms" }}
          aria-live="polite"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <span className="badge badge-live">
                <span className="status-dot out" />
                Power is out
              </span>
              <p className="mt-2 font-mono text-xs text-mist-faint">
                since {formatDateTime(ongoing.startTime)} · {humanize(ongoing.cause).toLowerCase()}
              </p>
              {ongoing.stage != null && (
                <span className="mt-3 flex items-center gap-2">
                  <StageBars stage={ongoing.stage} />
                  <span className="font-mono text-xs text-signal">stage {ongoing.stage} of 8</span>
                </span>
              )}
            </div>
            <LiveDuration
              startTime={ongoing.startTime.toISOString()}
              className="shrink-0 text-3xl text-live sm:text-4xl"
            />
          </div>

          {zones.length > 0 && (
            <div className="mt-6 border-t border-grid-line pt-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-mist-dim">
                Safe window remaining
              </p>
              <ZoneRiskMeter zones={zones} startTime={ongoing.startTime.toISOString()} />
            </div>
          )}

          {zonesAtRisk.length > 0 && (
            <p className="mt-5 flex items-start gap-2 rounded-md border border-live/40 bg-live/10 px-3 py-2 text-sm text-live">
              <IconWarning className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {zonesAtRisk.map((z) => z.name).join(", ")}{" "}
                {zonesAtRisk.length === 1 ? "has" : "have"} exceeded their safe outage threshold.
              </span>
            </p>
          )}

          <Link href={`/dashboard/outages/${ongoing.id}`} className="btn-ghost mt-5">
            Manage this outage <span className="arrow">→</span>
          </Link>
        </section>
      ) : (
        <section
          className="panel panel-online animate-fade-up p-5 sm:p-6"
          style={{ animationDelay: "60ms" }}
          aria-live="polite"
        >
          <span className="badge badge-online">
            <span className="status-dot online" />
            Grid is up
          </span>
          <p className="mt-3 text-sm text-mist-dim">
            No outage currently in progress
            {readyAssets.length > 0 && ` · ${readyAssets.length} backup ${readyAssets.length === 1 ? "asset" : "assets"} ready`}
            .
          </p>
          <Link href="/dashboard/outages" className="btn-ghost mt-4">
            Log an outage <span className="arrow">→</span>
          </Link>
        </section>
      )}

      {/* ---------- Stats ---------- */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Outage Hours (30d)"
          value={totalHoursThisMonth}
          decimals={1}
          suffix="h"
          tone={totalHoursThisMonth > 0 ? "signal" : "default"}
          icon={<IconClock className="h-4 w-4" />}
          delay={0}
        />
        <StatCard
          label="Critical Zones"
          value={zones.length}
          icon={<IconShield className="h-4 w-4" />}
          delay={70}
        />
        <StatCard
          label="Power Assets"
          value={assets.length}
          icon={<IconGenerator className="h-4 w-4" />}
          delay={140}
        />
        <StatCard
          label="Need Attention"
          value={faultyAssets.length}
          tone={faultyAssets.length > 0 ? "live" : "online"}
          icon={<IconWarning className="h-4 w-4" />}
          delay={210}
        />
      </div>

      {/* ---------- Chart + losses ---------- */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="panel animate-fade-up p-5 lg:col-span-2" style={{ animationDelay: "120ms" }}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold tracking-wide">Last 14 Days</h2>
            <span className="font-mono text-xs text-mist-faint">hours without power</span>
          </div>
          <OutageChart data={chartData} />
        </section>

        <section className="panel animate-fade-up flex flex-col justify-center p-5" style={{ animationDelay: "180ms" }}>
          <p className="text-xs uppercase tracking-wide text-mist-faint">Logged losses (30d)</p>
          <p className={`mt-2 font-display text-3xl font-bold ${totalLoss > 0 ? "text-live" : "text-mist"}`}>
            {formatRand(totalLoss)}
          </p>
          <p className="mt-2 text-sm text-mist-dim">
            {recentImpacts.length === 0
              ? "No zone impacts recorded yet — log one during your next outage to start building the record."
              : `Across ${recentImpacts.length} zone impact ${recentImpacts.length === 1 ? "record" : "records"}.`}
          </p>
          <Link href="/dashboard/reports" className="btn-ghost mt-4">
            Export for insurance <span className="arrow">→</span>
          </Link>
        </section>
      </div>

      {/* ---------- Recent outages ---------- */}
      <section className="panel animate-fade-up p-5" style={{ animationDelay: "240ms" }}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-wide">Recent Outages</h2>
          <Link href="/dashboard/outages" className="btn-ghost">
            View all <span className="arrow">→</span>
          </Link>
        </div>

        {recentOutages.length === 0 ? (
          <p className="py-4 text-center text-sm text-mist-dim">No closed outages logged yet.</p>
        ) : (
          <ul className="divide-y divide-grid-line">
            {recentOutages.map((outage, i) => (
              <li key={outage.id} className="animate-fade-up" style={{ animationDelay: `${260 + i * 50}ms` }}>
                <Link
                  href={`/dashboard/outages/${outage.id}`}
                  className="group -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-3 transition-colors hover:bg-grid-raised/60"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{humanize(outage.cause)}</span>
                      {outage.stage != null && (
                        <span className="badge badge-neutral shrink-0">stage {outage.stage}</span>
                      )}
                    </span>
                    <span className="mt-0.5 block font-mono text-xs text-mist-faint">
                      {relativeTime(outage.startTime)}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-sm text-mist-dim transition-colors group-hover:text-signal">
                    {formatHoursShort(hoursBetween(outage.startTime, outage.endTime))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------- Setup nudge for a brand new org ---------- */}
      {zones.length === 0 && (
        <EmptyState
          icon={<IconShield className="h-6 w-6" />}
          title="Start with your critical zones"
          body="Loadstar can only tell you what an outage cost once it knows what needs power and for how long it can safely go without."
          action={
            <Link href="/dashboard/zones" className="btn-primary">
              Add your first zone <span className="arrow">→</span>
            </Link>
          }
        />
      )}

      {faultyAssets.length > 0 && (
        <section className="panel panel-live animate-fade-up p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide text-live">
            <IconBolt className="h-5 w-5" />
            Power Assets Need Attention
          </h2>
          <p className="mt-1 text-sm text-mist-dim">{faultyAssets.map((a) => a.name).join(", ")}</p>
          <Link href="/dashboard/assets" className="btn-ghost mt-3">
            Manage power assets <span className="arrow">→</span>
          </Link>
        </section>
      )}
    </div>
  );
}
