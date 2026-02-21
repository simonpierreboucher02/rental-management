"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatPercent, calculateFinancials } from "@/lib/financial";
import { Building2, ArrowLeft, Home, Wrench, TrendingUp, Plus, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { getPaymentStatusLabel } from "@/lib/risk-score";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface PropertyDetail {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  currentValue: number;
  downPayment: number;
  units: Array<{
    id: string;
    unitNumber: string;
    bedrooms: number;
    bathrooms: number;
    status: string;
    baseRent: number;
    leases: Array<{
      id: string;
      monthlyRent: number;
      endDate: string;
      tenant: { firstName: string; lastName: string };
      payments: Array<{ status: string; amount: number; dueDate: string }>;
    }>;
    tickets: Array<{ id: string; title: string; priority: string }>;
  }>;
  expenses: Array<{
    id: string;
    description: string;
    amount: number;
    category: string;
    date: string;
  }>;
  mortgages: Array<{
    id: string;
    lender: string;
    monthlyPayment: number;
    currentBalance: number;
    interestRate: number;
  }>;
}

function AddUnitModal({ propertyId, onClose, onSuccess }: { propertyId: string; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ unitNumber: "", bedrooms: "1", bathrooms: "1", squareFeet: "", baseRent: "", status: "VACANT", propertyId });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/units", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, bedrooms: parseInt(form.bedrooms), bathrooms: parseFloat(form.bathrooms), squareFeet: parseFloat(form.squareFeet) || null, baseRent: parseFloat(form.baseRent) }),
    });
    setLoading(false);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Ajouter une unité</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">N° Unité *</label>
              <input required value={form.unitNumber} onChange={e => setForm({ ...form, unitNumber: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="101" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loyer base ($) *</label>
              <input required type="number" value={form.baseRent} onChange={e => setForm({ ...form, baseRent: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ch.</label>
              <select value={form.bedrooms} onChange={e => setForm({ ...form, bedrooms: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">S.Bain</label>
              <select value={form.bathrooms} onChange={e => setForm({ ...form, bathrooms: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                {[1, 1.5, 2, 2.5, 3].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">pi²</label>
              <input type="number" value={form.squareFeet} onChange={e => setForm({ ...form, squareFeet: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-blue-400">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Ajouter l'unité
          </button>
        </form>
      </div>
    </div>
  );
}

export default function PropertyDetailPage({ params }: { params: { id: string } }) {
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddUnit, setShowAddUnit] = useState(false);

  const loadProperty = () => {
    fetch(`/api/properties/${params.id}`).then(r => r.json()).then(d => { setProperty(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { loadProperty(); }, [params.id]);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  if (!property) return <div className="p-6 text-gray-500">Propriété non trouvée</div>;

  const totalUnits = property.units.length;
  const occupiedUnits = property.units.filter(u => u.status === "OCCUPIED").length;
  const monthlyRent = property.units.flatMap(u => u.leases).reduce((sum, l) => sum + l.monthlyRent, 0);
  const monthlyExpenses = property.expenses.reduce((sum, e) => sum + e.amount, 0) / Math.max(1, Math.ceil((Date.now() - new Date(property.expenses[property.expenses.length - 1]?.date || Date.now()).getTime()) / (30 * 24 * 60 * 60 * 1000)));
  const monthlyDebt = property.mortgages.reduce((sum, m) => sum + m.monthlyPayment, 0);

  const financials = calculateFinancials({
    paymentsReceived: monthlyRent,
    taxes: 0, insurance: 0, maintenance: 0, management: 0,
    debtService: monthlyDebt,
    propertyValue: property.currentValue,
    downPayment: property.downPayment,
    totalUnits,
    rentedUnits: occupiedUnits,
    avgRent: totalUnits > 0 ? monthlyRent / Math.max(occupiedUnits, 1) : 0,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/properties" className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{property.name}</h1>
          <p className="text-sm text-gray-500">{property.address}, {property.city}</p>
        </div>
      </div>

      {/* Financial metrics */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Cashflow/mois</div>
          <div className={`text-xl font-bold ${financials.cashflow >= 0 ? "text-green-600" : "text-red-600"}`}>{formatCurrency(financials.cashflow)}</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Taux occupation</div>
          <div className="text-xl font-bold text-blue-600">{formatPercent(financials.occupancyRate)}</div>
          <div className="text-xs text-gray-500">{occupiedUnits}/{totalUnits} unités</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">NOI mensuel</div>
          <div className="text-xl font-bold text-indigo-600">{formatCurrency(financials.noi)}</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-xs text-gray-500 mb-1">Cap Rate</div>
          <div className="text-xl font-bold text-purple-600">{formatPercent(financials.capRate)}</div>
          <div className="text-xs text-gray-500">Val: {formatCurrency(property.currentValue)}</div>
        </div>
      </div>

      {/* Units */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Unités ({totalUnits})</h2>
          <button onClick={() => setShowAddUnit(true)} className="text-blue-600 text-sm font-medium flex items-center gap-1">
            <Plus className="w-4 h-4" />Ajouter
          </button>
        </div>
        <div className="divide-y divide-gray-50">
          {property.units.map(unit => {
            const activeLease = unit.leases[0];
            const lastPayment = activeLease?.payments[0];
            const statusStyle = lastPayment ? getPaymentStatusLabel(lastPayment.status) : null;
            return (
              <div key={unit.id} className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg p-2 ${unit.status === "OCCUPIED" ? "bg-green-100" : unit.status === "VACANT" ? "bg-gray-100" : "bg-orange-100"}`}>
                      <Home className={`w-4 h-4 ${unit.status === "OCCUPIED" ? "text-green-600" : unit.status === "VACANT" ? "text-gray-600" : "text-orange-600"}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">Unité {unit.unitNumber}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${unit.status === "OCCUPIED" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                          {unit.status === "OCCUPIED" ? "Occupée" : unit.status === "VACANT" ? "Vacante" : "Maintenance"}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">{unit.bedrooms}ch · {unit.bathrooms}sdb</div>
                      {activeLease && <div className="text-xs text-gray-500">{activeLease.tenant.firstName} {activeLease.tenant.lastName}</div>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">{formatCurrency(activeLease?.monthlyRent ?? unit.baseRent)}/mois</div>
                    {statusStyle && lastPayment && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${statusStyle.bgColor} ${statusStyle.color}`}>{statusStyle.label}</span>
                    )}
                  </div>
                </div>
                {unit.tickets.length > 0 && (
                  <div className="mt-2 ml-11">
                    <span className="text-xs text-orange-600 flex items-center gap-1">
                      <Wrench className="w-3 h-3" />{unit.tickets.length} ticket(s) ouvert(s)
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mortgages */}
      {property.mortgages.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Hypothèques</h2>
          </div>
          {property.mortgages.map(m => (
            <div key={m.id} className="px-4 py-3">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{m.lender}</p>
                  <p className="text-xs text-gray-500">Taux: {m.interestRate}% · Solde: {formatCurrency(m.currentBalance)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-red-600">{formatCurrency(m.monthlyPayment)}/mois</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddUnit && (
        <AddUnitModal propertyId={property.id} onClose={() => setShowAddUnit(false)} onSuccess={() => { setShowAddUnit(false); loadProperty(); }} />
      )}
    </div>
  );
}
