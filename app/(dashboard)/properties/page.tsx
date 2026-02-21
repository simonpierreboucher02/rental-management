"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatPercent } from "@/lib/financial";
import { Building2, Plus, ChevronRight, Home, MapPin } from "lucide-react";
import Link from "next/link";
import { AddPropertyModal } from "@/components/properties/AddPropertyModal";

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  propertyType: string;
  currentValue: number;
  units: Array<{
    id: string;
    status: string;
    baseRent: number;
    leases: Array<{ monthlyRent: number }>;
  }>;
  mortgages: Array<{ monthlyPayment: number }>;
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const loadProperties = () => {
    fetch("/api/properties")
      .then((r) => r.json())
      .then((d) => {
        setProperties(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadProperties();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Immeubles</h1>
          <p className="text-sm text-gray-500">{properties.length} propriétés</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Ajouter
        </button>
      </div>

      <div className="space-y-4">
        {properties.map((property) => {
          const totalUnits = property.units.length;
          const occupiedUnits = property.units.filter(
            (u) => u.status === "OCCUPIED"
          ).length;
          const occupancyRate =
            totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0;
          const monthlyRent = property.units
            .flatMap((u) => u.leases)
            .reduce((sum, l) => sum + l.monthlyRent, 0);
          const monthlyDebt = property.mortgages.reduce(
            (sum, m) => sum + m.monthlyPayment,
            0
          );

          return (
            <Link
              key={property.id}
              href={`/properties/${property.id}`}
              className="block bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 rounded-xl p-2.5">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {property.name}
                      </h3>
                      <div className="flex items-center text-xs text-gray-500 mt-0.5">
                        <MapPin className="w-3 h-3 mr-1" />
                        {property.address}, {property.city}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 mt-1" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gray-50 rounded-lg p-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Home className="w-3 h-3 text-gray-500" />
                      <span className="text-xs text-gray-500">Unités</span>
                    </div>
                    <div className="text-sm font-bold text-gray-900">
                      {occupiedUnits}/{totalUnits}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatPercent(occupancyRate)} occupé
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-lg p-2.5 text-center">
                    <div className="text-xs text-gray-500 mb-1">Loyers/mois</div>
                    <div className="text-sm font-bold text-green-700">
                      {formatCurrency(monthlyRent)}
                    </div>
                  </div>

                  <div className="bg-orange-50 rounded-lg p-2.5 text-center">
                    <div className="text-xs text-gray-500 mb-1">Hypothèque</div>
                    <div className="text-sm font-bold text-orange-700">
                      {formatCurrency(monthlyDebt)}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}

        {properties.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Aucun immeuble</p>
            <button
              onClick={() => setShowAdd(true)}
              className="mt-3 text-blue-600 text-sm font-medium"
            >
              Ajouter votre premier immeuble
            </button>
          </div>
        )}
      </div>

      {showAdd && (
        <AddPropertyModal
          onClose={() => setShowAdd(false)}
          onSuccess={() => {
            setShowAdd(false);
            loadProperties();
          }}
        />
      )}
    </div>
  );
}
