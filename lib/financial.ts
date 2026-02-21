// ============================================================
// MODULE C — Calculs Financiers
// Formules conformes au CLAUDE.md
// ============================================================

export interface FinancialInputs {
  paymentsReceived: number;     // Somme loyers perçus
  taxes: number;
  insurance: number;
  maintenance: number;
  management: number;
  debtService: number;          // Paiements hypothécaires mensuels
  propertyValue: number;
  downPayment: number;
  totalUnits: number;
  rentedUnits: number;
  avgRent: number;
}

export interface FinancialMetrics {
  grossRevenue: number;
  operationalExpenses: number;
  noi: number;
  cashflow: number;
  capRate: number;       // %
  cashOnCash: number;    // %
  occupancyRate: number; // %
  vacancyLoss: number;
}

export function calculateFinancials(inputs: FinancialInputs): FinancialMetrics {
  const grossRevenue = inputs.paymentsReceived;
  const operationalExpenses =
    inputs.taxes + inputs.insurance + inputs.maintenance + inputs.management;
  const noi = grossRevenue - operationalExpenses;
  const cashflow = noi - inputs.debtService;
  const capRate =
    inputs.propertyValue > 0 ? (noi / inputs.propertyValue) * 100 : 0;
  const cashOnCash =
    inputs.downPayment > 0 ? (cashflow / inputs.downPayment) * 100 : 0;
  const occupancyRate =
    inputs.totalUnits > 0
      ? (inputs.rentedUnits / inputs.totalUnits) * 100
      : 0;
  const vacantUnits = inputs.totalUnits - inputs.rentedUnits;
  const vacancyLoss = vacantUnits * inputs.avgRent;

  return {
    grossRevenue,
    operationalExpenses,
    noi,
    cashflow,
    capRate,
    cashOnCash,
    occupancyRate,
    vacancyLoss,
  };
}

// Annualise monthly values
export function annualize(monthly: number): number {
  return monthly * 12;
}

// Project 12 months of cashflow
export interface CashflowProjectionInput {
  baseMonthlyRent: number;
  monthlyExpenses: number;
  monthlyDebtService: number;
  occupancyRate: number;      // 0-100
  rentIncreasePercent?: number;
  vacancySimPercent?: number;
}

export interface MonthlyProjection {
  month: string;
  grossRevenue: number;
  expenses: number;
  noi: number;
  cashflow: number;
}

export function projectCashflow(
  input: CashflowProjectionInput,
  startDate: Date = new Date()
): MonthlyProjection[] {
  const months: MonthlyProjection[] = [];
  const {
    baseMonthlyRent,
    monthlyExpenses,
    monthlyDebtService,
    occupancyRate,
    rentIncreasePercent = 0,
    vacancySimPercent,
  } = input;

  const effectiveOccupancy =
    vacancySimPercent !== undefined
      ? (100 - vacancySimPercent) / 100
      : occupancyRate / 100;

  for (let i = 0; i < 12; i++) {
    const date = new Date(startDate);
    date.setMonth(date.getMonth() + i);
    const monthName = date.toLocaleString("fr-CA", {
      month: "short",
      year: "2-digit",
    });

    // Apply rent increase annually (after 12 months)
    const rentMultiplier = 1 + (rentIncreasePercent / 100) * (i / 12);
    const grossRevenue =
      baseMonthlyRent * rentMultiplier * effectiveOccupancy;
    const noi = grossRevenue - monthlyExpenses;
    const cashflow = noi - monthlyDebtService;

    months.push({
      month: monthName,
      grossRevenue: Math.round(grossRevenue),
      expenses: Math.round(monthlyExpenses),
      noi: Math.round(noi),
      cashflow: Math.round(cashflow),
    });
  }

  return months;
}

// Format currency (CAD)
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}
