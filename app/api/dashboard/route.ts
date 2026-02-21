import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  // All properties
  const properties = await prisma.property.findMany({
    include: {
      units: {
        include: {
          leases: {
            where: { status: "ACTIVE" },
            include: {
              payments: {
                where: {
                  dueDate: { gte: startOfMonth, lte: endOfMonth },
                },
              },
            },
          },
        },
      },
      expenses: {
        where: { date: { gte: startOfMonth, lte: endOfMonth } },
      },
      mortgages: true,
    },
  });

  // KPI calculations
  let totalUnits = 0;
  let occupiedUnits = 0;
  let monthlyRevenue = 0;
  let latePaymentsCount = 0;
  let monthlyExpenses = 0;
  let monthlyDebt = 0;

  for (const property of properties) {
    totalUnits += property.units.length;
    occupiedUnits += property.units.filter(u => u.status === "OCCUPIED").length;

    for (const unit of property.units) {
      for (const lease of unit.leases) {
        for (const payment of lease.payments) {
          if (payment.status === "PAID" || payment.status === "PARTIAL" || payment.status === "LATE") {
            monthlyRevenue += payment.amount;
          }
          if (payment.status === "LATE" || payment.status === "UNPAID") {
            latePaymentsCount++;
          }
        }
      }
    }

    monthlyExpenses += property.expenses.reduce((sum, e) => sum + e.amount, 0);
    monthlyDebt += property.mortgages.reduce((sum, m) => sum + m.monthlyPayment, 0);
  }

  const noi = monthlyRevenue - monthlyExpenses;
  const cashflow = noi - monthlyDebt;
  const occupancyRate = totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0;

  // Alerts
  const alerts = await prisma.alert.findMany({
    where: { isRead: false },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  // Late payments
  const latePayments = await prisma.payment.findMany({
    where: {
      status: { in: ["LATE", "UNPAID"] },
    },
    include: {
      lease: {
        include: {
          tenant: true,
          unit: { include: { property: true } },
        },
      },
    },
    orderBy: { dueDate: "asc" },
    take: 5,
  });

  // Expiring leases (next 90 days)
  const in90Days = new Date();
  in90Days.setDate(in90Days.getDate() + 90);
  const expiringLeases = await prisma.lease.findMany({
    where: {
      status: "ACTIVE",
      endDate: { lte: in90Days },
    },
    include: {
      tenant: true,
      unit: { include: { property: true } },
    },
    orderBy: { endDate: "asc" },
    take: 5,
  });

  // Open maintenance tickets
  const openTickets = await prisma.maintenanceTicket.findMany({
    where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
    include: { unit: { include: { property: true } } },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    take: 5,
  });

  return NextResponse.json({
    kpis: {
      cashflow,
      noi,
      monthlyRevenue,
      monthlyExpenses,
      latePaymentsCount,
      occupancyRate,
      totalUnits,
      occupiedUnits,
    },
    alerts,
    urgencies: {
      latePayments,
      expiringLeases,
      openTickets,
    },
  });
}
