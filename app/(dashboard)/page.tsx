"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatPercent } from "@/lib/financial";
import { getPaymentStatusLabel } from "@/lib/risk-score";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Building2,
  CreditCard,
  Home,
  Wrench,
  Bell,
  Plus,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { CashflowChart } from "@/components/dashboard/CashflowChart";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface DashboardData {
  kpis: {
    cashflow: number;
    noi: number;
    monthlyRevenue: number;
    monthlyExpenses: number;
    latePaymentsCount: number;
    occupancyRate: number;
    totalUnits: number;
    occupiedUnits: number;
  };
  alerts: Array<{
    id: string;
    type: string;
    severity: string;
    title: string;
    message: string;
  }>;
  urgencies: {
    latePayments: Array<{
      id: string;
      amount: number;
      dueDate: string;
      status: string;
      lease: {
        tenant: { firstName: string; lastName: string };
        unit: { unitNumber: string; property: { name: string } };
      };
    }>;
    expiringLeases: Array<{
      id: string;
      endDate: string;
      tenant: { firstName: string; lastName: string };
      unit: { unitNumber: string; property: { name: string } };
    }>;
    openTickets: Array<{
      id: string;
      title: string;
      priority: string;
      unit: { unitNumber: string; property: { name: string } };
    }>;
  };
}

function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "neutral";
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div className={`rounded-lg p-2 ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend && (
          <div
            className={`flex items-center text-xs font-medium ${
              trend === "up"
                ? "text-green-600"
                : trend === "down"
                ? "text-red-600"
                : "text-gray-500"
            }`}
          >
            {trend === "up" ? (
              <TrendingUp className="w-3 h-3 mr-1" />
            ) : trend === "down" ? (
              <TrendingDown className="w-3 h-3 mr-1" />
            ) : null}
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        <div className="text-sm text-gray-500 mt-0.5">{title}</div>
        {subtitle && (
          <div className="text-xs text-gray-400 mt-1">{subtitle}</div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const kpis = data?.kpis;
  const urgencies = data?.urgencies;

  const totalUrgencies =
    (urgencies?.latePayments.length ?? 0) +
    (urgencies?.expiringLeases.length ?? 0) +
    (urgencies?.openTickets.length ?? 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-sm text-gray-500">
            {format(new Date(), "MMMM yyyy", { locale: fr })}
          </p>
        </div>
        {(data?.alerts.length ?? 0) > 0 && (
          <div className="relative">
            <Bell className="w-6 h-6 text-gray-600" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
              {data?.alerts.length}
            </span>
          </div>
        )}
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <KPICard
          title="Cashflow ce mois"
          value={formatCurrency(kpis?.cashflow ?? 0)}
          icon={TrendingUp}
          color={(kpis?.cashflow ?? 0) >= 0 ? "bg-green-500" : "bg-red-500"}
          trend={(kpis?.cashflow ?? 0) >= 0 ? "up" : "down"}
          subtitle={`NOI: ${formatCurrency(kpis?.noi ?? 0)}`}
        />
        <KPICard
          title="Loyers en retard"
          value={String(kpis?.latePaymentsCount ?? 0)}
          icon={AlertTriangle}
          color={
            (kpis?.latePaymentsCount ?? 0) > 0
              ? "bg-red-500"
              : "bg-green-500"
          }
          trend={
            (kpis?.latePaymentsCount ?? 0) > 0 ? "down" : "neutral"
          }
        />
        <KPICard
          title="Taux occupation"
          value={formatPercent(kpis?.occupancyRate ?? 0)}
          icon={Home}
          color="bg-blue-500"
          subtitle={`${kpis?.occupiedUnits ?? 0}/${kpis?.totalUnits ?? 0} unités`}
        />
        <KPICard
          title="Dépenses ce mois"
          value={formatCurrency(kpis?.monthlyExpenses ?? 0)}
          icon={CreditCard}
          color="bg-orange-500"
          trend="neutral"
        />
      </div>

      {/* Cashflow Chart */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Projection Cashflow 12 mois
        </h2>
        <CashflowChart />
      </div>

      {/* Urgences */}
      {totalUrgencies > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              <h2 className="text-sm font-semibold text-gray-900">Urgences</h2>
              <span className="bg-orange-100 text-orange-700 text-xs px-1.5 py-0.5 rounded-full font-medium">
                {totalUrgencies}
              </span>
            </div>
          </div>

          <div className="divide-y divide-gray-50">
            {/* Late payments */}
            {urgencies?.latePayments.map((p) => {
              const statusStyle = getPaymentStatusLabel(p.status);
              return (
                <Link
                  key={p.id}
                  href="/payments"
                  className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusStyle.bgColor} ${statusStyle.color}`}
                      >
                        {statusStyle.label}
                      </span>
                      <span className="text-xs text-gray-500 truncate">
                        {p.lease.unit.property.name} · Unité{" "}
                        {p.lease.unit.unitNumber}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {p.lease.tenant.firstName} {p.lease.tenant.lastName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(p.amount)} · dû le{" "}
                      {format(new Date(p.dueDate), "d MMM", { locale: fr })}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              );
            })}

            {/* Expiring leases */}
            {urgencies?.expiringLeases.map((l) => {
              const daysLeft = Math.ceil(
                (new Date(l.endDate).getTime() - new Date().getTime()) /
                  (1000 * 60 * 60 * 24)
              );
              return (
                <Link
                  key={l.id}
                  href="/leases"
                  className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                        Bail expirant
                      </span>
                      <span className="text-xs text-gray-500 truncate">
                        {l.unit.property.name} · Unité {l.unit.unitNumber}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {l.tenant.firstName} {l.tenant.lastName}
                    </p>
                    <p className="text-xs text-gray-500">
                      Expire dans{" "}
                      <span
                        className={
                          daysLeft <= 30 ? "text-red-600 font-medium" : ""
                        }
                      >
                        {daysLeft} jours
                      </span>{" "}
                      (
                      {format(new Date(l.endDate), "d MMM yyyy", {
                        locale: fr,
                      })}
                      )
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              );
            })}

            {/* Open tickets */}
            {urgencies?.openTickets.slice(0, 3).map((t) => (
              <Link
                key={t.id}
                href="/maintenance"
                className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        t.priority === "URGENT"
                          ? "bg-red-100 text-red-700"
                          : t.priority === "HIGH"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      <Wrench className="w-3 h-3 inline mr-1" />
                      {t.priority === "URGENT"
                        ? "Urgent"
                        : t.priority === "HIGH"
                        ? "Haute priorité"
                        : "Maintenance"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {t.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {t.unit.property.name} · Unité {t.unit.unitNumber}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/properties"
          className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md transition-shadow"
        >
          <div className="bg-blue-100 rounded-lg p-2">
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-900">Immeubles</div>
            <div className="text-xs text-gray-500">Voir le portefeuille</div>
          </div>
        </Link>

        <Link
          href="/maintenance"
          className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md transition-shadow"
        >
          <div className="bg-orange-100 rounded-lg p-2">
            <Wrench className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-900">
              Maintenance
            </div>
            <div className="text-xs text-gray-500">
              {urgencies?.openTickets.length ?? 0} tickets ouverts
            </div>
          </div>
        </Link>
      </div>

      {/* FAB — Add payment */}
      <Link
        href="/payments"
        className="fixed bottom-20 right-4 md:bottom-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg px-4 py-3 flex items-center gap-2 font-medium text-sm transition-colors z-40"
      >
        <Plus className="w-5 h-5" />
        <span className="hidden sm:inline">Ajouter Paiement</span>
      </Link>
    </div>
  );
}
