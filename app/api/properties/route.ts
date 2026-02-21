import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const properties = await prisma.property.findMany({
    include: {
      units: {
        include: {
          leases: {
            where: { status: "ACTIVE" },
            include: { tenant: true },
          },
        },
      },
      mortgages: true,
      _count: { select: { units: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(properties);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const property = await prisma.property.create({ data: body });
  return NextResponse.json(property, { status: 201 });
}
