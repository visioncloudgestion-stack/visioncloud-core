import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  Users,
  Wrench,
  Layers,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ModuleType } from '../../types';
import { formatCurrency } from '../../utils/formatters';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchModalOpen,
    setIsSearchModalOpen,
    patients,
    orders,
    products,
    setActiveModule,
  } = useApp();

  const [query, setQuery] = useState('');

  const filteredPatients = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return patients
      .filter((p) => p.fullName.toLowerCase().includes(q) || p.dni.includes(q))
      .slice(0, 4);
  }, [patients, query]);

  const filteredOrders = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return orders
      .filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.patientName.toLowerCase().includes(q) ||
          o.frameModel.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [orders, query]);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products
      .filter(
        (p) =>
          p.code.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [products, query]);

  if (!isSearchModalOpen) return null;

  const navigateTo = (mod: ModuleType) => {
    setActiveModule(mod);
    setIsSearchModalOpen(false);
  };

  const hasResults =
    filteredPatients.length > 0 ||
    filteredOrders.length > 0 ||
    filteredProducts.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={() => setIsSearchModalOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl animate-in fade-in-0 zoom-in-95 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center border-b border-slate-800 px-4 py-3.5">
          <Search className="h-5 w-5 text-slate-400 mr-3 shrink-0" />
          <input
            type="text"
            placeholder="Buscar por paciente, DNI, nro de orden OT, modelo o código..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-200 mr-2"
              title="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchModalOpen(false)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition"
            title="Cerrar ventana de búsqueda (o presiona ESC o haz click afuera)"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cerrar</span>
            <kbd className="rounded bg-slate-900 px-1 py-0.2 text-[9px] text-slate-400 font-mono">ESC</kbd>
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {!query.trim() && (
            <div className="py-6 text-center">
              <div className="text-xs text-slate-400">
                Escribe para buscar instantáneamente en todos los módulos de VisionCloud
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  onClick={() => navigateTo('clients')}
                  className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-400 hover:bg-cyan-500/20"
                >
                  Ir a Clientes y Recetas
                </button>
                <button
                  onClick={() => navigateTo('orders')}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400 hover:bg-amber-500/20"
                >
                  Ir a Taller y Órdenes
                </button>
                <button
                  onClick={() => navigateTo('billing')}
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/20"
                >
                  Ir a Facturación ARCA
                </button>
              </div>
            </div>
          )}

          {query.trim() && !hasResults && (
            <div className="py-8 text-center text-xs text-slate-400">
              No se encontraron coincidencias para "{query}".
            </div>
          )}

          {/* Patients Group */}
          {filteredPatients.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-400 uppercase tracking-wider mb-2">
                <Users className="h-3 w-3" /> Pacientes ({filteredPatients.length})
              </div>
              <div className="space-y-1">
                {filteredPatients.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => navigateTo('clients')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-800/80 cursor-pointer transition"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        {p.fullName}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        DNI: {p.dni} • {p.healthInsurance.name} • Tel: {p.phone}
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders Group */}
          {filteredOrders.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 uppercase tracking-wider mb-2">
                <Wrench className="h-3 w-3" /> Órdenes de Trabajo ({filteredOrders.length})
              </div>
              <div className="space-y-1">
                {filteredOrders.map((o) => (
                  <div
                    key={o.id}
                    onClick={() => navigateTo('orders')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-800/80 cursor-pointer transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-amber-400">
                          {o.id}
                        </span>
                        <span className="text-xs font-medium text-slate-200">
                          {o.patientName}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                          {o.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {o.frameBrand} {o.frameModel} • Saldo: {formatCurrency(o.balanceAmount)}
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Products Group */}
          {filteredProducts.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-400 uppercase tracking-wider mb-2">
                <Layers className="h-3 w-3" /> Inventario ({filteredProducts.length})
              </div>
              <div className="space-y-1">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => navigateTo('inventory')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-800/80 cursor-pointer transition"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        {p.brand} {p.model} - {p.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Código: {p.code} • Precio: {formatCurrency(p.salePrice)}
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-indigo-400" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
