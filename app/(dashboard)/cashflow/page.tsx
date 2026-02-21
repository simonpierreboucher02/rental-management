"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatPercent } from "@/lib/financial";
import { TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from "recharts";

interface Projection {
  month: string;
  grossRevenue: number;
  expenses: number;
  noi: number;
  cashflow: number;
}

interface Summary {
  totalMonthlyRent: number;
  monthlyExpenses: number;
  monthlyDebt: number;
  occupancyRate: number;
}

export default function CashflowPage() {
  const [data, setData] = useState<Projection[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [rentIncrease, setRentIncrease] = useState(0);
  const [vacancySim, setVacancySim] = useState<number | "">("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (rentIncrease > 0) params.set("rentIncrease", String(rentIncrease));
    if (vacancySim !== "") params.set("vacancySim", String(vacancySim));
    
    fetch(`/api/cashflow?${params.toString()}`)
      .then(r => r.json())
      .then(d => { setData(d.projection ?? []); setSummary(d.summary); setLoading(false); })
      .catch(() => setLoading(false));
  }, [rentIncrease, vacancySim]);

  const totalCashflow = data.reduce((sum, d) => sum + d.cashflow, 0);
  const avgCashflow = data.length > 0 ? totalCashflow / data.length : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Projection Trésorerie</h1>
        <p className="text-sm text-gray-500">12 mois glissants</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Cashflow annuel projeté</div>
          <div className={`text-xl font-bold ${totalCashflow >= 0 ? "text-green-600" : "text-red-600"}`}>
            {formatCurrency(totalCashflow)}
          </div>
          <div className="text-xs text-gray-500">Moy: {formatCurrency(avgCashflow)}/mois</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Taux occupation</div>
          <div className="text-xl font-bold text-blue-600">
            {formatPercent(summary?.occupancyRate ?? 0)}
          </div>
          <div className="text-xs text-gray-500">Loyers: {formatCurrency(summary?.totalMonthlyRent ?? 0)}/mois</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Dépenses opérationnelles</div>
          <div className="text-xl font-bold text-orange-600">
            {formatCurrency(summary?.monthlyExpenses ?? 0)}/mois
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Service de dette</div>
          <div className="text-xl font-bold text-red-600">
            {formatCurrency(summary?.monthlyDebt ?? 0)}/mois
          </div>
        </div>
      </div>

      {/* Simulations */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Simulations</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Hausse loyer ({rentIncrease}%)
            </label>
            <input
              type="range" min="0" max="20" step="1"
              value={rentIncrease}
              onChange={(e) => setRentIncrease(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-0.5">
              <span>0%</span><span>20%</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Vacance simulée ({vacancySim === "" ? "actuelle" : `${vacancySim}%`})
            </label>
            <input
              type="range" min="0" max="50" step="5"
              value={vacancySim === "" ? 0 : vacancySim}
              onChange={(e) => setVacancySim(Number(e.target.value) || "")}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-0.5">
              <span>0%</span><span>50%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Cashflow par mois</h2>
        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip
                formatter={(value: number, name: string) => [`$${value.toLocaleString("fr-CA")}`, name === "cashflow" ? "Cashflow" : name === "grossRevenue" ? "Revenus" : name === "expenses" ? "Dépenses" : "NOI"]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "12px" }}
              />
              <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="3 3" />
              <Bar dataKey="grossRevenue" fill="#10b981" opacity={0.7} name="grossRevenue" radius={[2, 2, 0, 0]} />
              <Bar dataKey="expenses" fill="#f59e0b" opacity={0.7} name="expenses" radius={[2, 2, 0, 0]} />
              <Bar dataKey="cashflow" fill="#3b82f6" name="cashflow" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
