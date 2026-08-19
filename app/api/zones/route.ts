import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(1).max(150),
  description: z.string().max(500).optional().nullable(),
  maxSafeOutageHours: z.number().positive(),
  priority: z.enum(["critical", "high", "medium"]),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const zones = await prisma.criticalZone.findMany({
    where: { orgId: session.user.orgId },
    orderBy: [{ priority: "asc" }, { name: "asc" }],
  });
  return NextResponse.json(zones);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const zone = await prisma.criticalZone.create({
    data: { orgId: session.user.orgId, ...parsed.data },
  });
  return NextResponse.json(zone, { status: 201 });
}
