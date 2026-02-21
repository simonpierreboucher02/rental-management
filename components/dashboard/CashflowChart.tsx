"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface MonthlyProjection {
  month: string;
  grossRevenue: number;
  expenses: number;
  noi: number;
  cashflow: number;
}

export function CashflowChart() {
  const [data, setData] = useState<MonthlyProjection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cashflow")
      .then((r) => r.json())
      .then((d) => {
        setData(d.projection ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-48 flex items-center justify-center">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
        <defs>
          <linearGradient id="colorCashflow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v / 1000}k`}
        />
        <Tooltip
          formatter={(value: number, name: string) => [
            `$${value.toLocaleString("fr-CA")}`,
            name === "cashflow"
              ? "Cashflow"
              : name === "grossRevenue"
              ? "Revenus"
              : "Dépenses",
          ]}
          contentStyle={{
            borderRadius: "8px",
            border: "1px solid #e5e7eb",
            fontSize: "12px",
          }}
        />
        <Area
          type="monotone"
          dataKey="grossRevenue"
          stroke="#10b981"
          strokeWidth={2}
          fill="url(#colorRevenue)"
          name="grossRevenue"
        />
        <Area
          type="monotone"
          dataKey="cashflow"
          stroke="#3b82f6"
          strokeWidth={2}
          fill="url(#colorCashflow)"
          name="cashflow"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
