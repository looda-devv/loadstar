import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  criticalZoneId: z.string().min(1),
  exceededSafeLimit: z.boolean(),
  estimatedLoss: z.number().nonnegative().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const outage = await prisma.outageEvent.findUnique({ where: { id: params.id } });
  if (!outage || outage.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }
  const { criticalZoneId, exceededSafeLimit, estimatedLoss, notes } = parsed.data;

  const zone = await prisma.criticalZone.findUnique({ where: { id: criticalZoneId } });
  if (!zone || zone.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Zone not found" }, { status: 404 });
  }

  const impact = await prisma.zoneImpact.create({
    data: {
      outageEventId: params.id,
      criticalZoneId,
      exceededSafeLimit,
      estimatedLoss: estimatedLoss ?? null,
      notes: notes || null,
    },
  });
  return NextResponse.json(impact, { status: 201 });
}
