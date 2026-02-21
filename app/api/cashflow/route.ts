import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { projectCashflow } from "@/lib/financial";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const propertyId = searchParams.get("propertyId");
  const rentIncrease = parseFloat(searchParams.get("rentIncrease") ?? "0");
  const vacancySim = searchParams.get("vacancySim") ? parseFloat(searchParams.get("vacancySim")!) : undefined;

  const properties = await prisma.property.findMany({
    where: propertyId ? { id: propertyId } : undefined,
    include: {
      units: {
        include: {
          leases: { where: { status: "ACTIVE" } },
        },
      },
      expenses: {
        where: {
          date: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth() - 3, 1),
          },
        },
      },
      mortgages: true,
    },
  });

  let totalMonthlyRent = 0;
  let totalUnits = 0;
  let occupiedUnits = 0;
  let monthlyExpenses = 0;
  let monthlyDebt = 0;

  for (const property of properties) {
    totalUnits += property.units.length;
    for (const unit of property.units) {
      if (unit.status === "OCCUPIED") {
        occupiedUnits++;
        const activeLeases = unit.leases.filter(l => l.status === "ACTIVE");
        if (activeLeases.length > 0) {
          totalMonthlyRent += activeLeases[0].monthlyRent;
        }
      }
    }
    // Average monthly expenses (last 3 months)
    const expenseTotal = property.expenses.reduce((sum, e) => sum + e.amount, 0);
    monthlyExpenses += expenseTotal / 3;
    monthlyDebt += property.mortgages.reduce((sum, m) => sum + m.monthlyPayment, 0);
  }

  const occupancyRate = totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0;

  const projection = projectCashflow({
    baseMonthlyRent: totalMonthlyRent,
    monthlyExpenses,
    monthlyDebtService: monthlyDebt,
    occupancyRate,
    rentIncreasePercent: rentIncrease,
    vacancySimPercent: vacancySim,
  });

  return NextResponse.json({
    projection,
    summary: {
      totalMonthlyRent,
      monthlyExpenses,
      monthlyDebt,
      occupancyRate,
    },
  });
}
