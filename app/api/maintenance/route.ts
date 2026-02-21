import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const unitId = searchParams.get("unitId");

  const tickets = await prisma.maintenanceTicket.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(unitId ? { unitId } : {}),
    },
    include: {
      unit: { include: { property: true } },
    },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(tickets);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const ticket = await prisma.maintenanceTicket.create({ data: body });
  return NextResponse.json(ticket, { status: 201 });
}
