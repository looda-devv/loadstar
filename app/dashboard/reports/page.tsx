import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ReportsPage() {
  const session = await getServerSession(authOptions);
  const orgId = session!.user.orgId;

  const [outageCount, impactCount, assetCount] = await Promise.all([
    prisma.outageEvent.count({ where: { orgId } }),
    prisma.zoneImpact.count({ where: { criticalZone: { orgId } } }),
    prisma.powerAsset.count({ where: { orgId } }),
  ]);

  const reports = [
    { type: "outages", label: "Outage Log", count: outageCount, desc: "Every logged outage with cause, stage, and duration." },
    { type: "zone-impacts", label: "Zone Impact Log", count: impactCount, desc: "Per-zone impact records with estimated losses — useful for insurance claims." },
    { type: "assets", label: "Power Asset Register", count: assetCount, desc: "Generators, solar, and battery systems with status and service history." },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-mist-dim mt-1">Export records as CSV for insurance claims and planning.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {reports.map((r) => (
          <div key={r.type} className="panel p-5 flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold tracking-wide">{r.label}</h3>
              <p className="text-sm text-mist-dim mt-1">{r.desc}</p>
              <p className="text-xs font-mono text-mist-faint mt-2">{r.count} records</p>
            </div>
            <a href={`/api/reports/${r.type}`} className="btn-secondary shrink-0" download>
              Download CSV
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
