import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const propertyId = searchParams.get("propertyId");

  const units = await prisma.unit.findMany({
    where: propertyId ? { propertyId } : undefined,
    include: {
      property: true,
      leases: {
        where: { status: "ACTIVE" },
        include: { tenant: true },
      },
    },
    orderBy: { unitNumber: "asc" },
  });

  return NextResponse.json(units);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const unit = await prisma.unit.create({ data: body });
  return NextResponse.json(unit, { status: 201 });
}
