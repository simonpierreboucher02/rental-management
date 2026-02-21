import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const leases = await prisma.lease.findMany({
    include: {
      tenant: true,
      unit: { include: { property: true } },
      payments: { orderBy: { dueDate: "desc" }, take: 3 },
    },
    orderBy: { endDate: "asc" },
  });

  return NextResponse.json(leases);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const lease = await prisma.lease.create({ data: body });

  // Update unit status to OCCUPIED
  await prisma.unit.update({
    where: { id: body.unitId },
    data: { status: "OCCUPIED" },
  });

  return NextResponse.json(lease, { status: 201 });
}
