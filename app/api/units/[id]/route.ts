import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const unit = await prisma.unit.findUnique({
    where: { id: params.id },
    include: {
      property: true,
      leases: { include: { tenant: true, payments: { orderBy: { dueDate: "desc" } } } },
      tickets: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!unit) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(unit);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const unit = await prisma.unit.update({ where: { id: params.id }, data: body });
  return NextResponse.json(unit);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.unit.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
