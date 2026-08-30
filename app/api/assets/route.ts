import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(1).max(150),
  type: z.enum(["generator", "solar", "battery", "other"]),
  capacityKw: z.number().nonnegative().optional().nullable(),
  fuelType: z.string().max(50).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const assets = await prisma.powerAsset.findMany({
    where: { orgId: session.user.orgId },
    orderBy: { name: "asc" },
    // The UI shows a running fuel balance and recent history, so one log isn't enough.
    include: { fuelLogs: { orderBy: { date: "desc" }, take: 50 } },
  });
  return NextResponse.json(assets);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }
  const { name, type, capacityKw, fuelType, notes } = parsed.data;

  const asset = await prisma.powerAsset.create({
    data: {
      orgId: session.user.orgId,
      name,
      type,
      capacityKw: capacityKw ?? null,
      fuelType: fuelType || null,
      notes: notes || null,
    },
  });
  return NextResponse.json(asset, { status: 201 });
}
