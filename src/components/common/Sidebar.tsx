import React from 'react';
import {
  Users,
  Wrench,
  Receipt,
  Layers,
  ShoppingBag,
  Sparkles,
  Glasses,
  Cloud,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Settings,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ModuleType } from '../../types';
import { MODULE_THEMES } from '../../data/mockData';

export const Sidebar: React.FC = () => {
  const {
    activeModule,
    setActiveModule,
    patients,
    orders,
    products,
    invoices,
    activeBranch,
    isMultiBranch,
    storeSettings,
    setIsStoreSettingsOpen,
  } = useApp();

  const currentTheme = MODULE_THEMES[activeModule];

  // Calculate live badge counts
  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'En laboratorio' || o.status === 'En montaje'
  ).length;

  const lowStockCount = products.filter((p) => {
    const currentStock = p.stockByBranch[activeBranch.id] || 0;
    return currentStock <= p.minStock;
  }).length;

  const navItems: {
    id: ModuleType;
    label: string;
    subtext: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    badgeAlert?: boolean;
    colorHex: string;
  }[] = [
    {
      id: 'clients',
      label: 'Clientes y Recetas',
      subtext: 'Refracción OD/OI y comparativa',
      icon: Users,
      badge: patients.length,
      colorHex: '#06B6D4',
    },
    {
      id: 'orders',
      label: 'Órdenes de Trabajo',
      subtext: 'Taller, tickets y WhatsApp',
      icon: Wrench,
      badge: pendingOrdersCount > 0 ? `${pendingOrdersCount} activos` : undefined,
      badgeAlert: pendingOrdersCount > 0,
      colorHex: '#F59E0B',
    },
    {
      id: 'billing',
      label: 'Facturación y Caja',
      subtext: 'Comprobantes ARCA y pagos',
      icon: Receipt,
      badge: invoices.length,
      colorHex: '#10B981',
    },
    {
      id: 'inventory',
      label: isMultiBranch ? 'Inventario y Sucursales' : 'Inventario y Stock',
      subtext: isMultiBranch ? 'Stock multisucursal y alertas' : 'Stock de armazones y cristales',
      icon: Layers,
      badge: lowStockCount > 0 ? `${lowStockCount} alertas` : undefined,
      badgeAlert: lowStockCount > 0,
      colorHex: '#6366F1',
    },
    {
      id: 'catalog',
      label: 'Catálogo Web Público',
      subtext: 'Vidriera interactiva online',
      icon: ShoppingBag,
      badge: 'Online',
      colorHex: '#F43F5E',
    },
  ];

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col justify-between border-r border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-950">
      {/* Top Branding */}
      <div>
        <div className="flex h-13 items-center justify-between border-b border-slate-200 px-3.5 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => setIsStoreSettingsOpen(true)}
            title="Configurar nombre y datos de la óptica"
            className="group flex items-center gap-2.5 text-left min-w-0 flex-1"
          >
            {/* Custom Modern Logo: Cloud + Lens */}
            <div
              className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-500 shadow-md"
              style={{
                backgroundColor: currentTheme.colorHex,
                boxShadow: `0 0 12px ${currentTheme.colorHex}55`,
              }}
            >
              <Glasses className="h-4 w-4 text-slate-950" strokeWidth={2.4} />
              <div className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-slate-900 ring-1.5 ring-white dark:ring-slate-950">
                <Cloud className="h-2 w-2 text-cyan-400" />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-bold tracking-tight text-slate-900 dark:text-white">
                <span className="text-sm font-extrabold tracking-tight truncate">
                  {storeSettings.name}
                </span>
                <Settings className="h-3 w-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                VisionCloud Core
              </div>
            </div>
          </button>
        </div>

        {/* Section title */}
        <div className="px-4 pt-3 pb-1 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Módulos del Sistema
        </div>

        {/* Navigation list */}
        <nav className="space-y-1 px-2">
          {navItems.map((item) => {
            const isActive = activeModule === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={`group relative flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-all duration-150 ${
                  isActive
                    ? 'font-medium shadow-sm ring-1'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/80 dark:hover:text-slate-200'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: `${item.colorHex}14`,
                        color: item.colorHex,
                        borderLeft: `3px solid ${item.colorHex}`,
                      }
                    : {}
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-all ${
                      isActive
                        ? 'shadow-sm'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:group-hover:bg-slate-800'
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: item.colorHex,
                            color: '#020617',
                          }
                        : {}
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>

                  <div className="truncate">
                    <div
                      className={`text-xs font-semibold truncate ${
                        isActive ? '' : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {item.subtext}
                    </div>
                  </div>
                </div>

                {item.badge && (
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.2 text-[9px] font-semibold transition ${
                      isActive
                        ? 'shadow-sm'
                        : item.badgeAlert
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: `${item.colorHex}25`,
                            color: item.colorHex,
                          }
                        : {}
                    }
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer info & ARCA status */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800/80">
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800/80 dark:bg-slate-900/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>ARCA / AFIP Online</span>
            </div>
            <span className="font-mono text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">
              WSFE v1
            </span>
          </div>
          <div className="mt-1 text-[9px] text-slate-500 dark:text-slate-400">
            {isMultiBranch ? (
              <>Sucursal: <strong className="text-slate-700 dark:text-slate-300">{activeBranch.code}</strong></>
            ) : (
              <>Comercio: <strong className="text-slate-700 dark:text-slate-300">Local Único</strong></>
            )}
          </div>
          <div className="mt-0.5 flex items-center justify-between text-[9px] text-slate-500 dark:text-slate-400">
            <span>VisionCloud Core v2.4</span>
            <span className="font-mono text-cyan-600 dark:text-cyan-400">ARG</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
