import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const impact = await prisma.zoneImpact.findUnique({
    where: { id: params.id },
    include: { outageEvent: true },
  });
  if (!impact || impact.outageEvent.orgId !== session.user.orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.zoneImpact.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
