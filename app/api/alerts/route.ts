import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Auto-generate alerts based on current state
  await generateAlerts();

  const alerts = await prisma.alert.findMany({
    where: { isRead: false },
    include: { property: true, lease: { include: { tenant: true } } },
    orderBy: [{ severity: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(alerts);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await prisma.alert.update({ where: { id }, data: { isRead: true } });
  return NextResponse.json({ success: true });
}

async function generateAlerts() {
  const now = new Date();
  
  // Check late payments
  const latePayments = await prisma.payment.findMany({
    where: { status: { in: ["LATE", "UNPAID"] } },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });

  for (const payment of latePayments) {
    const existing = await prisma.alert.findFirst({
      where: { type: "PAYMENT_LATE", leaseId: payment.leaseId, isRead: false },
    });
    if (!existing) {
      const daysLate = Math.floor((now.getTime() - payment.dueDate.getTime()) / (1000 * 60 * 60 * 24));
      await prisma.alert.create({
        data: {
          type: "PAYMENT_LATE",
          severity: daysLate > 30 ? "CRITICAL" : "WARNING",
          title: `Loyer ${payment.status === "UNPAID" ? "impayé" : "en retard"} — ${payment.lease.tenant.firstName} ${payment.lease.tenant.lastName}`,
          message: `Loyer ${daysLate} jours de retard pour ${payment.lease.unit.property.name}`,
          propertyId: payment.lease.unit.propertyId,
          leaseId: payment.leaseId,
        },
      });
    }
  }

  // Check expiring leases
  const in90Days = new Date(now);
  in90Days.setDate(in90Days.getDate() + 90);
  
  const expiringLeases = await prisma.lease.findMany({
    where: { status: "ACTIVE", endDate: { lte: in90Days } },
    include: { tenant: true, unit: { include: { property: true } } },
  });

  for (const lease of expiringLeases) {
    const daysLeft = Math.ceil((lease.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const existing = await prisma.alert.findFirst({
      where: { type: "LEASE_EXPIRING", leaseId: lease.id, isRead: false },
    });
    if (!existing) {
      await prisma.alert.create({
        data: {
          type: "LEASE_EXPIRING",
          severity: daysLeft <= 30 ? "CRITICAL" : "WARNING",
          title: `Bail expirant — ${lease.tenant.firstName} ${lease.tenant.lastName}`,
          message: `Le bail expire dans ${daysLeft} jours (${lease.unit.property.name}, Unité ${lease.unit.unitNumber})`,
          propertyId: lease.unit.propertyId,
          leaseId: lease.id,
        },
      });
    }
  }
}
