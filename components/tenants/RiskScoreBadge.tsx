import { RiskScore } from "@/lib/risk-score";

export function RiskScoreBadge({ score }: { score: RiskScore }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${score.bgColor} ${score.color}`}>
      {score.label} ({score.score})
    </span>
  );
}
