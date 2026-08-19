import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const outage = await prisma.outageEvent.findUnique({
    where: { id: params.id },
    include: { impacts: { include: { criticalZone: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!outage || outage.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(outage);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const outage = await prisma.outageEvent.findUnique({ where: { id: params.id } });
  if (!outage || outage.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const allowed: Record<string, any> = {};
  if (body.endTime === "now") {
    allowed.endTime = new Date();
  } else if (typeof body.endTime === "string") {
    allowed.endTime = new Date(body.endTime);
  }

  const updated = await prisma.outageEvent.update({ where: { id: params.id }, data: allowed });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const outage = await prisma.outageEvent.findUnique({ where: { id: params.id } });
  if (!outage || outage.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.outageEvent.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
