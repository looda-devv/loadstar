import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const asset = await prisma.powerAsset.findUnique({ where: { id: params.id } });
  if (!asset || asset.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const allowed: Record<string, any> = {};
  if (typeof body.status === "string") allowed.status = body.status;
  if (typeof body.lastServiceDate === "string") allowed.lastServiceDate = new Date(body.lastServiceDate);

  const updated = await prisma.powerAsset.update({ where: { id: params.id }, data: allowed });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const asset = await prisma.powerAsset.findUnique({ where: { id: params.id } });
  if (!asset || asset.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.powerAsset.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
