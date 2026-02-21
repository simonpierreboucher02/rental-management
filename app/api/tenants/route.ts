import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tenants = await prisma.tenant.findMany({
    include: {
      leases: {
        include: {
          unit: { include: { property: true } },
          payments: { orderBy: { dueDate: "desc" } },
        },
      },
    },
    orderBy: { lastName: "asc" },
  });

  return NextResponse.json(tenants);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const tenant = await prisma.tenant.create({ data: body });
  return NextResponse.json(tenant, { status: 201 });
}
