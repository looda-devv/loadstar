import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toCSV } from "@/lib/utils";

export async function GET(req: Request, { params }: { params: { type: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.orgId;

  let rows: Record<string, any>[] = [];
  let filename = "export.csv";

  if (params.type === "outages") {
    const outages = await prisma.outageEvent.findMany({ where: { orgId }, orderBy: { startTime: "desc" } });
    rows = outages.map((o) => {
      const end = o.endTime ?? new Date();
      const hours = (end.getTime() - o.startTime.getTime()) / (1000 * 60 * 60);
      return {
        cause: o.cause,
        stage: o.stage ?? "",
        startTime: o.startTime.toISOString(),
        endTime: o.endTime ? o.endTime.toISOString() : "ongoing",
        durationHours: hours.toFixed(2),
        notes: o.notes || "",
      };
    });
    filename = "outage-log.csv";
  } else if (params.type === "zone-impacts") {
    const impacts = await prisma.zoneImpact.findMany({
      where: { criticalZone: { orgId } },
      orderBy: { createdAt: "desc" },
      include: { criticalZone: true, outageEvent: true },
    });
    rows = impacts.map((i) => ({
      zone: i.criticalZone.name,
      outageStart: i.outageEvent.startTime.toISOString(),
      exceededSafeLimit: i.exceededSafeLimit ? "yes" : "no",
      estimatedLoss: i.estimatedLoss ?? "",
      notes: i.notes || "",
    }));
    filename = "zone-impact-log.csv";
  } else if (params.type === "assets") {
    const assets = await prisma.powerAsset.findMany({ where: { orgId }, orderBy: { name: "asc" } });
    rows = assets.map((a) => ({
      name: a.name,
      type: a.type,
      capacityKw: a.capacityKw ?? "",
      fuelType: a.fuelType || "",
      status: a.status,
      lastServiceDate: a.lastServiceDate ? a.lastServiceDate.toISOString().slice(0, 10) : "",
    }));
    filename = "power-assets.csv";
  } else {
    return NextResponse.json({ error: "Unknown report type" }, { status: 400 });
  }

  const csv = toCSV(rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
