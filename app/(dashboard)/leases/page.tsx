"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/financial";
import { FileText, Plus, AlertTriangle, X, Loader2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { fr } from "date-fns/locale";

interface Lease {
  id: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  status: string;
  tenant: { firstName: string; lastName: string };
  unit: { unitNumber: string; property: { name: string } };
}

function AddLeaseModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState<Array<{ id: string; firstName: string; lastName: string }>>([]);
  const [units, setUnits] = useState<Array<{ id: string; unitNumber: string; property: { name: string }; status: string }>>([]);
  const [form, setForm] = useState({
    tenantId: "", unitId: "", startDate: "", endDate: "",
    monthlyRent: "", depositAmount: "", status: "ACTIVE",
  });

  useEffect(() => {
    Promise.all([fetch("/api/tenants").then(r => r.json()), fetch("/api/units").then(r => r.json())])
      .then(([t, u]) => { setTenants(t); setUnits(u.filter((unit: { status: string }) => unit.status === "VACANT")); });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/leases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        monthlyRent: parseFloat(form.monthlyRent),
        depositAmount: parseFloat(form.depositAmount) || 0,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      }),
    });
    setLoading(false);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Nouveau bail</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Locataire *</label>
            <select required value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">Sélectionner...</option>
              {tenants.map(t => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unité (vacante) *</label>
            <select required value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">Sélectionner...</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.property.name} — Unité {u.unitNumber}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Début *</label>
              <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fin *</label>
              <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loyer/mois ($) *</label>
              <input required type="number" value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Dépôt ($)</label>
              <input type="number" value={form.depositAmount} onChange={(e) => setForm({ ...form, depositAmount: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-blue-400">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Créer le bail
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LeasesPage() {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const loadLeases = () => {
    fetch("/api/leases").then((r) => r.json()).then((d) => { setLeases(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { loadLeases(); }, []);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  const now = new Date();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Baux</h1>
          <p className="text-sm text-gray-500">{leases.filter(l => l.status === "ACTIVE").length} baux actifs</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 hover:bg-blue-700">
          <Plus className="w-4 h-4" />Nouveau bail
        </button>
      </div>

      <div className="space-y-3">
        {leases.map((lease) => {
          const daysLeft = differenceInDays(new Date(lease.endDate), now);
          const isExpiringSoon = daysLeft <= 90 && daysLeft >= 0;
          const isExpired = daysLeft < 0;

          return (
            <div key={lease.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${isExpired ? "bg-red-100" : isExpiringSoon ? "bg-yellow-100" : "bg-green-100"}`}>
                    <FileText className={`w-4 h-4 ${isExpired ? "text-red-600" : isExpiringSoon ? "text-yellow-600" : "text-green-600"}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{lease.tenant.firstName} {lease.tenant.lastName}</p>
                    <p className="text-xs text-gray-500">{lease.unit.property.name} · Unité {lease.unit.unitNumber}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">{formatCurrency(lease.monthlyRent)}/mois</div>
                  <div className="text-xs text-gray-500">Dépôt: {formatCurrency(lease.depositAmount)}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{format(new Date(lease.startDate), "d MMM yyyy", { locale: fr })} → {format(new Date(lease.endDate), "d MMM yyyy", { locale: fr })}</span>
                {isExpiringSoon && (
                  <span className={`flex items-center gap-1 font-medium ${daysLeft <= 30 ? "text-red-600" : "text-yellow-600"}`}>
                    <AlertTriangle className="w-3 h-3" />
                    {daysLeft} jours
                  </span>
                )}
                {isExpired && (
                  <span className="flex items-center gap-1 font-medium text-red-600">
                    <AlertTriangle className="w-3 h-3" />
                    Expiré
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {leases.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Aucun bail</p>
          </div>
        )}
      </div>

      {showAdd && <AddLeaseModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); loadLeases(); }} />}
    </div>
  );
}
