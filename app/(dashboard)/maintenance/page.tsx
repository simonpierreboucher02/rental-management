"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/financial";
import { Wrench, Plus, X, Loader2 } from "lucide-react";

interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  estimatedCost: number | null;
  actualCost: number | null;
  vendor: string | null;
  requestedDate: string;
  completedDate: string | null;
  unit: { unitNumber: string; property: { name: string } };
}

function priorityColor(priority: string) {
  switch (priority) {
    case "URGENT": return { bg: "bg-red-100", text: "text-red-700", label: "Urgent" };
    case "HIGH": return { bg: "bg-orange-100", text: "text-orange-700", label: "Haute" };
    case "MEDIUM": return { bg: "bg-yellow-100", text: "text-yellow-700", label: "Moyenne" };
    default: return { bg: "bg-gray-100", text: "text-gray-700", label: "Basse" };
  }
}

function statusLabel(status: string) {
  switch (status) {
    case "OPEN": return { label: "Ouvert", bg: "bg-blue-100", text: "text-blue-700" };
    case "IN_PROGRESS": return { label: "En cours", bg: "bg-purple-100", text: "text-purple-700" };
    case "COMPLETED": return { label: "Complété", bg: "bg-green-100", text: "text-green-700" };
    default: return { label: status, bg: "bg-gray-100", text: "text-gray-700" };
  }
}

function AddTicketModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [units, setUnits] = useState<Array<{ id: string; unitNumber: string; property: { name: string } }>>([]);
  const [form, setForm] = useState({
    unitId: "", title: "", description: "",
    priority: "MEDIUM", status: "OPEN",
    estimatedCost: "", vendor: "", vendorPhone: "",
  });

  useEffect(() => {
    fetch("/api/units").then(r => r.json()).then(setUnits);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/maintenance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        estimatedCost: parseFloat(form.estimatedCost) || null,
      }),
    });
    setLoading(false);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Nouveau ticket</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unité *</label>
            <select required value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">Sélectionner...</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.property.name} — Unité {u.unitNumber}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="ex: Fuite robinet cuisine" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priorité</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                <option value="LOW">Basse</option>
                <option value="MEDIUM">Moyenne</option>
                <option value="HIGH">Haute</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Coût estimé ($)</label>
              <input type="number" value={form.estimatedCost} onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fournisseur</label>
            <input value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Nom de l'entreprise" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 disabled:bg-blue-400">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Créer le ticket
          </button>
        </form>
      </div>
    </div>
  );
}

export default function MaintenancePage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [showAdd, setShowAdd] = useState(false);

  const loadTickets = () => {
    const url = filter !== "ALL" ? `/api/maintenance?status=${filter}` : "/api/maintenance";
    fetch(url).then(r => r.json()).then(d => { setTickets(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { setLoading(true); loadTickets(); }, [filter]);

  const openCount = tickets.filter(t => t.status === "OPEN" || t.status === "IN_PROGRESS").length;
  const totalCost = tickets.filter(t => t.status === "COMPLETED").reduce((sum, t) => sum + (t.actualCost ?? 0), 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Maintenance</h1>
          <p className="text-sm text-gray-500">{openCount} tickets ouverts · {formatCurrency(totalCost)} coûts complétés</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 hover:bg-blue-700">
          <Plus className="w-4 h-4" />Nouveau
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4">
        {[{ label: "Tous", value: "ALL" }, { label: "Ouverts", value: "OPEN" }, { label: "En cours", value: "IN_PROGRESS" }, { label: "Complétés", value: "COMPLETED" }].map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)} className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === f.value ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const pColor = priorityColor(ticket.priority);
            const sLabel = statusLabel(ticket.status);
            return (
              <div key={ticket.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-start gap-3">
                    <div className={`rounded-lg p-2 mt-0.5 ${pColor.bg}`}>
                      <Wrench className={`w-4 h-4 ${pColor.text}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900">{ticket.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${pColor.bg} ${pColor.text}`}>{pColor.label}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sLabel.bg} ${sLabel.text}`}>{sLabel.label}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{ticket.unit.property.name} · Unité {ticket.unit.unitNumber}</p>
                    </div>
                  </div>
                  {(ticket.estimatedCost || ticket.actualCost) && (
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900">{formatCurrency(ticket.actualCost ?? ticket.estimatedCost ?? 0)}</div>
                      <div className="text-xs text-gray-400">{ticket.actualCost ? "réel" : "estimé"}</div>
                    </div>
                  )}
                </div>
                {ticket.description && <p className="text-xs text-gray-600 ml-11 mb-2">{ticket.description}</p>}
                {ticket.vendor && <p className="text-xs text-gray-500 ml-11"><span className="font-medium">Fournisseur:</span> {ticket.vendor}</p>}
              </div>
            );
          })}
          {tickets.length === 0 && (
            <div className="text-center py-12">
              <Wrench className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Aucun ticket de maintenance</p>
            </div>
          )}
        </div>
      )}

      {showAdd && <AddTicketModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); loadTickets(); }} />}
    </div>
  );
}
