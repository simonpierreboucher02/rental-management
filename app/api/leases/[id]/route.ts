import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lease = await prisma.lease.findUnique({
    where: { id: params.id },
    include: {
      tenant: true,
      unit: { include: { property: true } },
      payments: { orderBy: { dueDate: "desc" } },
    },
  });

  if (!lease) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(lease);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const lease = await prisma.lease.update({ where: { id: params.id }, data: body });
  return NextResponse.json(lease);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.lease.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
