import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "monthly";
  const year = parseInt(searchParams.get("year") ?? new Date().getFullYear().toString());
  const month = parseInt(searchParams.get("month") ?? (new Date().getMonth() + 1).toString());

  if (type === "monthly") {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const payments = await prisma.payment.findMany({
      where: {
        dueDate: { gte: startDate, lte: endDate },
      },
      include: {
        lease: {
          include: {
            tenant: true,
            unit: { include: { property: true } },
          },
        },
      },
    });

    const expenses = await prisma.expense.findMany({
      where: { date: { gte: startDate, lte: endDate } },
      include: { property: true },
    });

    return NextResponse.json({ payments, expenses, period: { year, month } });
  }

  if (type === "annual") {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    const payments = await prisma.payment.findMany({
      where: { dueDate: { gte: startDate, lte: endDate }, status: "PAID" },
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
    });

    const expenses = await prisma.expense.findMany({
      where: { date: { gte: startDate, lte: endDate } },
      include: { property: true },
    });

    // Monthly breakdown
    const monthlyBreakdown = Array.from({ length: 12 }, (_, i) => {
      const mPayments = payments.filter(p => new Date(p.dueDate).getMonth() === i);
      const mExpenses = expenses.filter(e => new Date(e.date).getMonth() === i);
      return {
        month: i + 1,
        revenue: mPayments.reduce((sum, p) => sum + p.amount, 0),
        expenses: mExpenses.reduce((sum, e) => sum + e.amount, 0),
      };
    });

    return NextResponse.json({ payments, expenses, monthlyBreakdown, year });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
