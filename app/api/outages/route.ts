import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  cause: z.enum(["load_shedding", "fault", "planned_maintenance", "other"]),
  stage: z.number().int().min(1).max(8).optional().nullable(),
  startTime: z.string(),
  notes: z.string().max(1000).optional().nullable(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const outages = await prisma.outageEvent.findMany({
    where: { orgId: session.user.orgId },
    orderBy: { startTime: "desc" },
    include: { impacts: { include: { criticalZone: true } } },
  });
  return NextResponse.json(outages);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Only one outage can be "ongoing" (no endTime) at a time per org
  const ongoing = await prisma.outageEvent.findFirst({
    where: { orgId: session.user.orgId, endTime: null },
  });
  if (ongoing) {
    return NextResponse.json(
      { error: "An outage is already in progress. Close it before logging a new one." },
      { status: 409 }
    );
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }
  const { cause, stage, startTime, notes } = parsed.data;

  const outage = await prisma.outageEvent.create({
    data: {
      orgId: session.user.orgId,
      cause,
      stage: stage ?? null,
      startTime: new Date(startTime),
      notes: notes || null,
    },
  });
  return NextResponse.json(outage, { status: 201 });
}
