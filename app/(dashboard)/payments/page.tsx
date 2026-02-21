"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/financial";
import { getPaymentStatusLabel } from "@/lib/risk-score";
import { CreditCard, Plus, Filter, X, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Payment {
  id: string;
  amount: number;
  dueDate: string;
  paidDate: string | null;
  status: string;
  paymentMethod: string | null;
  lease: {
    tenant: { firstName: string; lastName: string };
    unit: { unitNumber: string; property: { name: string } };
    monthlyRent: number;
  };
}

function AddPaymentModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [leases, setLeases] = useState<Array<{
    id: string;
    tenant: { firstName: string; lastName: string };
    unit: { unitNumber: string; property: { name: string } };
    monthlyRent: number;
  }>>([]);
  const [form, setForm] = useState({
    leaseId: "",
    amount: "",
    dueDate: new Date().toISOString().split("T")[0],
    paidDate: new Date().toISOString().split("T")[0],
    status: "PAID",
    paymentMethod: "TRANSFER",
    notes: "",
  });

  useEffect(() => {
    fetch("/api/leases")
      .then((r) => r.json())
      .then((d) => setLeases(d.filter((l: { status: string }) => l.status === "ACTIVE")));
  }, []);

  const handleLeaseChange = (leaseId: string) => {
    const lease = leases.find((l) => l.id === leaseId);
    setForm({
      ...form,
      leaseId,
      amount: lease ? String(lease.monthlyRent) : "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: parseFloat(form.amount),
        dueDate: new Date(form.dueDate).toISOString(),
        paidDate: form.paidDate ? new Date(form.paidDate).toISOString() : null,
      }),
    });

    setLoading(false);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Enregistrer un paiement</h2>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bail / Locataire *
            </label>
            <select
              required
              value={form.leaseId}
              onChange={(e) => handleLeaseChange(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            >
              <option value="">Sélectionner...</option>
              {leases.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.tenant.firstName} {l.tenant.lastName} — {l.unit.property.name} Unité {l.unit.unitNumber}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Montant ($) *
              </label>
              <input
                required
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Statut *
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option value="PAID">Payé</option>
                <option value="PARTIAL">Partiel</option>
                <option value="LATE">En retard</option>
                <option value="UNPAID">Impayé</option>
                <option value="PENDING">En attente</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date d'échéance
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date paiement
              </label>
              <input
                type="date"
                value={form.paidDate}
                onChange={(e) => setForm({ ...form, paidDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mode de paiement
            </label>
            <select
              value={form.paymentMethod}
              onChange={(e) =>
                setForm({ ...form, paymentMethod: e.target.value })
              }
              className="w-full border rounded-lg px-3 py-2 text-sm"
            >
              <option value="TRANSFER">Virement</option>
              <option value="E-TRANSFER">Virement Interac</option>
              <option value="CASH">Comptant</option>
              <option value="CHEQUE">Chèque</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              rows={2}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-blue-400"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Enregistrer
          </button>
        </form>
      </div>
    </div>
  );
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [showAdd, setShowAdd] = useState(false);

  const loadPayments = () => {
    const url =
      filter !== "ALL" ? `/api/payments?status=${filter}` : "/api/payments";
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        setPayments(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    loadPayments();
  }, [filter]);

  const statusFilters = [
    { label: "Tous", value: "ALL" },
    { label: "En retard", value: "LATE" },
    { label: "Impayés", value: "UNPAID" },
    { label: "Payés", value: "PAID" },
    { label: "Partiels", value: "PARTIAL" },
  ];

  const totalAmount = payments
    .filter((p) => p.status === "PAID" || p.status === "PARTIAL")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Loyers</h1>
          <p className="text-sm text-gray-500">
            {payments.length} paiements · {formatCurrency(totalAmount)} perçus
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Ajouter
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4">
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === f.value
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((payment) => {
            const statusStyle = getPaymentStatusLabel(payment.status);
            return (
              <div
                key={payment.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 rounded-lg p-2">
                      <CreditCard className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900">
                          {payment.lease.tenant.firstName}{" "}
                          {payment.lease.tenant.lastName}
                        </p>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusStyle.bgColor} ${statusStyle.color}`}
                        >
                          {statusStyle.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {payment.lease.unit.property.name} · Unité{" "}
                        {payment.lease.unit.unitNumber}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">
                      {formatCurrency(payment.amount)}
                    </div>
                    {payment.amount < payment.lease.monthlyRent && (
                      <div className="text-xs text-orange-600">
                        / {formatCurrency(payment.lease.monthlyRent)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-2 pt-2 border-t border-gray-50">
                  <span className="text-xs text-gray-500">
                    Éch.:{" "}
                    {format(new Date(payment.dueDate), "d MMM yyyy", {
                      locale: fr,
                    })}
                  </span>
                  {payment.paidDate && (
                    <span className="text-xs text-green-600">
                      Reçu:{" "}
                      {format(new Date(payment.paidDate), "d MMM yyyy", {
                        locale: fr,
                      })}
                    </span>
                  )}
                  {payment.paymentMethod && (
                    <span className="text-xs text-gray-400">
                      {payment.paymentMethod}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {payments.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Aucun paiement trouvé</p>
            </div>
          )}
        </div>
      )}

      {showAdd && (
        <AddPaymentModal
          onClose={() => setShowAdd(false)}
          onSuccess={() => {
            setShowAdd(false);
            loadPayments();
          }}
        />
      )}

      {/* FAB */}
      <button
        onClick={() => setShowAdd(true)}
        className="fixed bottom-20 right-4 md:bottom-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg px-4 py-3 flex items-center gap-2 font-medium text-sm transition-colors z-40 md:hidden"
      >
        <Plus className="w-5 h-5" />
      </button>
    </div>
  );
}
