import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  date: z.string(),
  changeLitres: z.number(),
  runtimeHours: z.number().nonnegative().optional().nullable(),
  reason: z.string().max(200).optional().nullable(),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const asset = await prisma.powerAsset.findUnique({ where: { id: params.id } });
  if (!asset || asset.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }
  const { date, changeLitres, runtimeHours, reason } = parsed.data;

  const log = await prisma.fuelLog.create({
    data: {
      powerAssetId: params.id,
      date: new Date(date),
      changeLitres,
      runtimeHours: runtimeHours ?? null,
      reason: reason || null,
    },
  });
  return NextResponse.json(log, { status: 201 });
}
