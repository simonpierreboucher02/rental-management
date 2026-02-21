"use client";

import { useEffect, useState } from "react";
import { computeTenantRisk } from "@/lib/risk-score";
import { Users, Plus, Phone, Mail, ChevronRight, X, Loader2 } from "lucide-react";
import { RiskScoreBadge } from "@/components/tenants/RiskScoreBadge";

interface Tenant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  leases: Array<{
    status: string;
    unit: { unitNumber: string; property: { name: string } };
    payments: Array<{ status: string }>;
  }>;
}

function AddTenantModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", annualIncome: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/tenants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, annualIncome: parseFloat(form.annualIncome) || null }),
    });
    setLoading(false);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Ajouter un locataire</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
              <input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
              <input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Revenu annuel ($)</label>
            <input type="number" value={form.annualIncome} onChange={(e) => setForm({ ...form, annualIncome: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-blue-400">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Enregistrer
          </button>
        </form>
      </div>
    </div>
  );
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const loadTenants = () => {
    fetch("/api/tenants").then((r) => r.json()).then((d) => { setTenants(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { loadTenants(); }, []);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Locataires</h1>
          <p className="text-sm text-gray-500">{tenants.length} locataires</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 hover:bg-blue-700">
          <Plus className="w-4 h-4" />Ajouter
        </button>
      </div>

      <div className="space-y-3">
        {tenants.map((tenant) => {
          const allPayments = tenant.leases.flatMap((l) => l.payments);
          const risk = computeTenantRisk(allPayments);
          const activeLease = tenant.leases.find((l) => l.status === "ACTIVE");

          return (
            <div key={tenant.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-gray-100 rounded-full w-10 h-10 flex items-center justify-center">
                    <span className="text-sm font-semibold text-gray-600">
                      {tenant.firstName[0]}{tenant.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">{tenant.firstName} {tenant.lastName}</p>
                      <RiskScoreBadge score={risk} />
                    </div>
                    {activeLease && (
                      <p className="text-xs text-gray-500">{activeLease.unit.property.name} · Unité {activeLease.unit.unitNumber}</p>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
              <div className="flex gap-4 mt-3 pt-3 border-t border-gray-50">
                {tenant.email && (
                  <a href={`mailto:${tenant.email}`} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600">
                    <Mail className="w-3 h-3" />{tenant.email}
                  </a>
                )}
                {tenant.phone && (
                  <a href={`tel:${tenant.phone}`} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600">
                    <Phone className="w-3 h-3" />{tenant.phone}
                  </a>
                )}
              </div>
            </div>
          );
        })}

        {tenants.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Aucun locataire</p>
          </div>
        )}
      </div>

      {showAdd && <AddTenantModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); loadTenants(); }} />}
    </div>
  );
}
