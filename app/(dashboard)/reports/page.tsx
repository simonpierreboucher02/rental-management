"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/financial";
import { BarChart2, Download } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface ReportData {
  payments: Array<{
    id: string;
    amount: number;
    status: string;
    lease: { tenant: { firstName: string; lastName: string }; unit: { unitNumber: string; property: { name: string } } };
  }>;
  expenses: Array<{
    id: string;
    amount: number;
    category: string;
    description: string;
    property: { name: string };
  }>;
  monthlyBreakdown?: Array<{ month: number; revenue: number; expenses: number }>;
  period?: { year: number; month: number };
}

const EXPENSE_COLORS: Record<string, string> = {
  TAXES: "#ef4444", INSURANCE: "#f59e0b", MAINTENANCE: "#3b82f6",
  MANAGEMENT: "#8b5cf6", MORTGAGE: "#ec4899", UTILITIES: "#06b6d4", OTHER: "#6b7280",
};

const EXPENSE_LABELS: Record<string, string> = {
  TAXES: "Taxes", INSURANCE: "Assurance", MAINTENANCE: "Maintenance",
  MANAGEMENT: "Gestion", MORTGAGE: "Hypothèque", UTILITIES: "Utilitaires", OTHER: "Autre",
};

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState("monthly");
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ type: reportType, year: String(year), month: String(month) });
    fetch(`/api/reports?${params.toString()}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [reportType, year, month]);

  const totalRevenue = data?.payments?.filter(p => p.status === "PAID" || p.status === "PARTIAL").reduce((sum, p) => sum + p.amount, 0) ?? 0;
  const totalExpenses = data?.expenses?.reduce((sum, e) => sum + e.amount, 0) ?? 0;
  const noi = totalRevenue - totalExpenses;

  // Group expenses by category
  const expenseByCategory = data?.expenses?.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>) ?? {};

  const pieData = Object.entries(expenseByCategory).map(([key, value]) => ({
    name: EXPENSE_LABELS[key] ?? key,
    value,
    color: EXPENSE_COLORS[key] ?? "#6b7280",
  }));

  const exportCSV = () => {
    if (!data) return;
    const rows = [
      ["Type", "Description", "Montant", "Statut", "Propriété"],
      ...(data.payments ?? []).map(p => ["Loyer", `${p.lease.tenant.firstName} ${p.lease.tenant.lastName}`, p.amount, p.status, p.lease.unit.property.name]),
      ...(data.expenses ?? []).map(e => ["Dépense", e.description, e.amount, e.category, e.property.name]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport-${year}-${month}.csv`;
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Rapports</h1>
          <p className="text-sm text-gray-500">Analyse financière</p>
        </div>
        <button onClick={exportCSV} className="bg-white border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm font-medium flex items-center gap-2 hover:bg-gray-50">
          <Download className="w-4 h-4" />CSV
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
        <div className="flex gap-3 flex-wrap">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setReportType("monthly")} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${reportType === "monthly" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>Mensuel</button>
            <button onClick={() => setReportType("annual")} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${reportType === "annual" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>Annuel</button>
          </div>
          <select value={year} onChange={e => setYear(Number(e.target.value))} className="border rounded-lg px-3 py-2 text-sm">
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          {reportType === "monthly" && (
            <select value={month} onChange={e => setMonth(Number(e.target.value))} className="border rounded-lg px-3 py-2 text-sm">
              {["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"].map((m, i) => (
                <option key={i+1} value={i+1}>{m}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-green-50 rounded-xl p-4 text-center">
          <div className="text-xs text-gray-500 mb-1">Revenus</div>
          <div className="text-lg font-bold text-green-700">{formatCurrency(totalRevenue)}</div>
        </div>
        <div className="bg-orange-50 rounded-xl p-4 text-center">
          <div className="text-xs text-gray-500 mb-1">Dépenses</div>
          <div className="text-lg font-bold text-orange-700">{formatCurrency(totalExpenses)}</div>
        </div>
        <div className={`${noi >= 0 ? "bg-blue-50" : "bg-red-50"} rounded-xl p-4 text-center`}>
          <div className="text-xs text-gray-500 mb-1">NOI</div>
          <div className={`text-lg font-bold ${noi >= 0 ? "text-blue-700" : "text-red-700"}`}>{formatCurrency(noi)}</div>
        </div>
      </div>

      {/* Charts */}
      {!loading && pieData.length > 0 && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Dépenses par catégorie</h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="60%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {pieData.map((entry) => (
                <div key={entry.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></div>
                    <span className="text-gray-600">{entry.name}</span>
                  </div>
                  <span className="font-medium text-gray-900">{formatCurrency(entry.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {reportType === "annual" && data?.monthlyBreakdown && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Revenus vs Dépenses {year}</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.monthlyBreakdown.map(m => ({ ...m, name: ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"][m.month-1] }))} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#10b981" radius={[2,2,0,0]} name="Revenus" />
              <Bar dataKey="expenses" fill="#f59e0b" radius={[2,2,0,0]} name="Dépenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
