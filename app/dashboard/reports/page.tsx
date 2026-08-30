import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRand } from "@/lib/utils";
import { IconBolt, IconDownload, IconGenerator, IconWarning } from "@/components/ui/Icons";

export default async function ReportsPage() {
  const session = await getServerSession(authOptions);
  const orgId = session!.user.orgId;

  const [outageCount, impactCount, assetCount, lossAggregate] = await Promise.all([
    prisma.outageEvent.count({ where: { orgId } }),
    prisma.zoneImpact.count({ where: { criticalZone: { orgId } } }),
    prisma.powerAsset.count({ where: { orgId } }),
    prisma.zoneImpact.aggregate({
      where: { criticalZone: { orgId } },
      _sum: { estimatedLoss: true },
    }),
  ]);

  const totalLoss = lossAggregate._sum.estimatedLoss ?? 0;

  const reports = [
    {
      type: "outages",
      label: "Outage Log",
      count: outageCount,
      Icon: IconBolt,
      desc: "Every logged outage with cause, stage, and duration.",
    },
    {
      type: "zone-impacts",
      label: "Zone Impact Log",
      count: impactCount,
      Icon: IconWarning,
      desc: "Per-zone impact records with estimated losses — useful for insurance claims.",
    },
    {
      type: "assets",
      label: "Power Asset Register",
      count: assetCount,
      Icon: IconGenerator,
      desc: "Generators, solar, and battery systems with status and service history.",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Reports</h1>
        <p className="mt-1 text-sm text-mist-dim">
          Export records as CSV for insurance claims and planning.
        </p>
      </div>

      {impactCount > 0 && (
        <div className="panel animate-fade-up p-5" style={{ animationDelay: "60ms" }}>
          <p className="text-xs uppercase tracking-wide text-mist-faint">Total losses on record</p>
          <p className="mt-1 font-display text-3xl font-bold text-live">{formatRand(totalLoss)}</p>
          <p className="mt-1 text-sm text-mist-dim">
            Across {impactCount} zone impact {impactCount === 1 ? "record" : "records"} and{" "}
            {outageCount} logged {outageCount === 1 ? "outage" : "outages"}.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {reports.map((report, i) => {
          const empty = report.count === 0;
          return (
            <div
              key={report.type}
              className="panel panel-interactive group flex animate-fade-up flex-col p-5"
              style={{ animationDelay: `${120 + i * 70}ms` }}
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-grid-line bg-grid-raised text-signal transition-all duration-300 group-hover:scale-110 group-hover:border-signal/50">
                <report.Icon className="h-5 w-5" />
              </span>

              <h2 className="font-display text-lg font-bold tracking-wide">{report.label}</h2>
              <p className="mt-1 flex-1 text-sm text-mist-dim">{report.desc}</p>
              <p className="mt-3 font-mono text-xs text-mist-faint">
                {report.count} {report.count === 1 ? "record" : "records"}
              </p>

              {empty ? (
                <span className="btn-secondary mt-4 cursor-not-allowed opacity-40" aria-disabled="true">
                  Nothing to export yet
                </span>
              ) : (
                <a href={`/api/reports/${report.type}`} className="btn-secondary mt-4" download>
                  <IconDownload className="h-4 w-4" />
                  Download CSV
                </a>
              )}
            </div>
          );
        })}
      </div>

      <p className="animate-fade-up text-xs text-mist-faint" style={{ animationDelay: "340ms" }}>
        CSVs open directly in Excel, Numbers, and Google Sheets. Dates are exported in ISO format
        so they sort correctly in any spreadsheet.
      </p>
    </div>
  );
}
