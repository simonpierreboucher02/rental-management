// ============================================================
// MODULE G — Score Risque Locataire
// Conforme au CLAUDE.md
// ============================================================

export interface RiskScoreInput {
  latePayments: number;
  partialPayments: number;
  occupancyMonths?: number;
  maintenanceIncidents?: number;
}

export interface RiskScore {
  score: number;
  level: "LOW" | "MODERATE" | "HIGH";
  label: string;
  color: string;
  bgColor: string;
}

export function calculateRiskScore(input: RiskScoreInput): RiskScore {
  // Formula from CLAUDE.md: Score = 100 - (retards*10) - (paiementsPartiels*5)
  const score = Math.max(
    0,
    100 -
      input.latePayments * 10 -
      input.partialPayments * 5 -
      (input.maintenanceIncidents ?? 0) * 2
  );

  let level: "LOW" | "MODERATE" | "HIGH";
  let label: string;
  let color: string;
  let bgColor: string;

  if (score >= 80) {
    level = "LOW";
    label = "Faible risque";
    color = "text-green-700";
    bgColor = "bg-green-100";
  } else if (score >= 50) {
    level = "MODERATE";
    label = "Risque modéré";
    color = "text-yellow-700";
    bgColor = "bg-yellow-100";
  } else {
    level = "HIGH";
    label = "Risque élevé";
    color = "text-red-700";
    bgColor = "bg-red-100";
  }

  return { score, level, label, color, bgColor };
}

// Compute risk for a tenant based on their payment history
export function computeTenantRisk(payments: { status: string }[]): RiskScore {
  const latePayments = payments.filter(
    (p) => p.status === "LATE" || p.status === "UNPAID"
  ).length;
  const partialPayments = payments.filter(
    (p) => p.status === "PARTIAL"
  ).length;

  return calculateRiskScore({ latePayments, partialPayments });
}

export function getPaymentStatusLabel(status: string): {
  label: string;
  color: string;
  bgColor: string;
} {
  switch (status) {
    case "PAID":
      return { label: "Payé", color: "text-green-700", bgColor: "bg-green-100" };
    case "PARTIAL":
      return { label: "Partiel", color: "text-orange-700", bgColor: "bg-orange-100" };
    case "LATE":
      return { label: "En retard", color: "text-yellow-700", bgColor: "bg-yellow-100" };
    case "UNPAID":
      return { label: "Impayé", color: "text-red-700", bgColor: "bg-red-100" };
    case "PENDING":
      return { label: "En attente", color: "text-blue-700", bgColor: "bg-blue-100" };
    default:
      return { label: status, color: "text-gray-700", bgColor: "bg-gray-100" };
  }
}
