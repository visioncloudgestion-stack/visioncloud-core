import React, { useState } from 'react';
import {
  Search,
  Moon,
  Sun,
  MapPin,
  ChevronDown,
  RotateCcw,
  Sparkles,
  Command,
  ShieldCheck,
  Check,
  Building2,
  Plus,
  Cloud,
  CloudOff,
  RefreshCw,
  Settings,
  Lock,
  Unlock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULE_THEMES } from '../../data/mockData';
import { AddBranchModal } from './AddBranchModal';
import { StoreSettingsModal } from './StoreSettingsModal';
import { AdminPinModal } from './AdminPinModal';

export const Header: React.FC = () => {
  const {
    activeModule,
    isDarkMode,
    toggleDarkMode,
    activeBranch,
    setActiveBranch,
    branches,
    isMultiBranch,
    resetToDefaults,
    setIsSearchModalOpen,
    isCloudConnected,
    isSyncing,
    syncWithCloud,
    addToast,
    storeSettings,
    isStoreSettingsOpen,
    setIsStoreSettingsOpen,
    isAdmin,
    lockAdminMode,
    isPinModalOpen,
    setIsPinModalOpen,
    openProtectedSettings,
  } = useApp();

  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isAddBranchModalOpen, setIsAddBranchModalOpen] = useState(false);
  const currentTheme = MODULE_THEMES[activeModule];

  const adminInitials = (storeSettings.adminName || 'AD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'AD';

  return (
    <>
      {/* Top dynamic indicator bar */}
      <div
        className="h-0.5 w-full transition-all duration-500 ease-out"
        style={{
          backgroundColor: currentTheme.colorHex,
          boxShadow: `0 0 8px ${currentTheme.colorHex}`,
        }}
      />

      <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-slate-200 bg-white/90 px-4 sm:px-5 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-900/90">
        {/* Left: Module breadcrumb / title indicator */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold tracking-wide transition-all duration-300"
            style={{
              backgroundColor: `${currentTheme.colorHex}18`,
              color: currentTheme.colorHex,
              border: `1px solid ${currentTheme.colorHex}35`,
            }}
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: currentTheme.colorHex }}
            />
            <span className="uppercase text-[11px] font-bold">{currentTheme.name}</span>
          </div>
          <span className="hidden text-xs text-slate-500 dark:text-slate-400 sm:inline-block">
            {currentTheme.tagline}
          </span>
        </div>

        {/* Center / Right controls */}
        <div className="flex items-center gap-2">
          {/* Quick Search Button */}
          <button
            onClick={() => setIsSearchModalOpen(true)}
            className="group flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-500 transition-all hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:border-slate-700"
          >
            <Search className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200" />
            <span className="hidden md:inline text-[11px]">Buscar paciente, OT o armazón...</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-slate-300 bg-white px-1 py-0.2 font-mono text-[9px] font-medium text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:inline-flex">
              <Command className="h-2.5 w-2.5" /> K
            </kbd>
          </button>

          {/* Branch Section: Single Store vs Multi-Branch */}
          {!isMultiBranch ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <button
                type="button"
                onClick={openProtectedSettings}
                title={isAdmin ? 'Clic para editar los datos de tu óptica' : 'Requiere PIN de Dueño para editar'}
                className="flex items-center gap-1.5 hover:text-cyan-400 transition"
              >
                <Building2 className="h-3 w-3 text-indigo-400" />
                <span className="font-semibold text-[11px] truncate max-w-[130px]">
                  {storeSettings.name}
                </span>
              </button>
              <span className="rounded bg-indigo-500/10 px-1 py-0.2 text-[9px] font-bold text-indigo-400 border border-indigo-500/20">
                Local Único
              </span>
              <button
                type="button"
                onClick={() => setIsAddBranchModalOpen(true)}
                title="Habilitar sucursales si abrís otro local"
                className="ml-1 text-[10px] text-slate-400 hover:text-indigo-400 underline font-medium"
              >
                + Sucursal
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <MapPin className="h-3 w-3 text-slate-400" />
                <span className="max-w-[120px] truncate sm:max-w-[150px] text-[11px]">{activeBranch.name}</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {isBranchDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsBranchDropdownOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-50 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl transition-all dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between px-2.5 py-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        Sucursales ({branches.length})
                      </span>
                      <button
                        onClick={() => {
                          setIsBranchDropdownOpen(false);
                          setIsAddBranchModalOpen(true);
                        }}
                        className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5"
                      >
                        <Plus className="h-2.5 w-2.5" /> Nueva
                      </button>
                    </div>
                    {branches.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          setActiveBranch(b);
                          setIsBranchDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                          b.id === activeBranch.id
                            ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white'
                            : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{b.name}</span>
                            {b.isMain && (
                              <span className="rounded bg-cyan-500/10 px-1 py-0.2 text-[9px] text-cyan-600 dark:text-cyan-400">
                                Matriz
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">{b.address}</div>
                        </div>
                        {b.id === activeBranch.id && (
                          <Check className="h-3.5 w-3.5 text-cyan-500" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Cloud Database Sync Status */}
          <button
            onClick={async () => {
              await syncWithCloud();
              if (!isCloudConnected) {
                addToast({
                  type: 'info',
                  title: 'Modo Local Activo',
                  message: 'Para sincronizar en la nube, ejecutá el script en el SQL Editor de Supabase.',
                });
              }
            }}
            title={
              isCloudConnected
                ? 'Conectado a Supabase Cloud (PostgreSQL). Clic para sincronizar.'
                : 'Modo Local (Tablas pendientes de crear en Supabase). Clic para verificar.'
            }
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
              isCloudConnected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:border-slate-700'
            }`}
          >
            {isCloudConnected ? (
              <Cloud className={`h-3.5 w-3.5 text-emerald-400 ${isSyncing ? 'animate-bounce' : ''}`} />
            ) : (
              <CloudOff className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span className="hidden md:inline text-[11px]">
              {isSyncing ? 'Sincronizando...' : isCloudConnected ? 'Nube Conectada' : 'Modo Local'}
            </span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isCloudConnected ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]' : 'bg-slate-400'
              }`}
            />
          </button>

          {/* Reset Demo Data (Admin only) */}
          {isAdmin && (
            <div className="relative">
              <button
                onClick={() => setShowResetConfirm(!showResetConfirm)}
                title="Restaurar datos demo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              {showResetConfirm && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowResetConfirm(false)}
                  />
                  <div className="absolute right-0 top-full z-50 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      ¿Restaurar datos de prueba?
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Se resetearán pacientes, órdenes, caja y catálogo al estado original de la demo.
                    </p>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        onClick={() => setShowResetConfirm(false)}
                        className="rounded-md px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => {
                          resetToDefaults();
                          setShowResetConfirm(false);
                        }}
                        className="rounded-md bg-rose-500 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-600"
                      >
                        Restaurar
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Store Settings Button (PIN protected) */}
          <button
            onClick={openProtectedSettings}
            title={
              isAdmin
                ? 'Configuración de la Óptica (nombre, dirección, WhatsApp, CUIT, PIN)'
                : 'Configuración de la Óptica (requiere PIN de Dueño)'
            }
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-cyan-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-cyan-400"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          {/* Dark / Light Mode Switcher */}
          <button
            onClick={toggleDarkMode}
            title={isDarkMode ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-amber-400 dark:hover:bg-slate-800 dark:hover:text-amber-300"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Role Switcher: Seller (No Costs) vs Admin (PIN Unlocked) */}
          {isAdmin ? (
            <button
              type="button"
              onClick={lockAdminMode}
              title="Modo Dueño activo (ves costos). Clic para bloquear y volver a Modo Vendedor."
              className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-left hover:bg-emerald-500/20 transition"
            >
              <div
                className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white shadow"
                style={{ backgroundColor: currentTheme.colorHex }}
              >
                {adminInitials}
              </div>
              <div className="hidden sm:block">
                <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 leading-tight">
                  <Unlock className="h-2.5 w-2.5" />
                  <span className="truncate max-w-[90px]">{storeSettings.adminName}</span>
                </div>
                <div className="text-[9px] text-slate-400 leading-tight">
                  Dueño • Clic p/ bloquear
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsPinModalOpen(true)}
              title="Estás en Modo Vendedor (costos ocultos). Clic para desbloquear Modo Dueño con PIN."
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-left hover:bg-amber-500/20 transition"
            >
              <Lock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <div className="hidden sm:block">
                <div className="text-[11px] font-bold text-amber-400 leading-tight">
                  Modo Vendedor
                </div>
                <div className="text-[9px] text-slate-400 leading-tight">
                  Sin costos • Ingresar PIN
                </div>
              </div>
            </button>
          )}
        </div>
      </header>

      {/* Add Branch Modal */}
      <AddBranchModal
        isOpen={isAddBranchModalOpen}
        onClose={() => setIsAddBranchModalOpen(false)}
      />

      {/* Store Settings Modal */}
      <StoreSettingsModal
        isOpen={isStoreSettingsOpen}
        onClose={() => setIsStoreSettingsOpen(false)}
      />

      {/* Admin PIN Unlock Modal */}
      <AdminPinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
      />
    </>
  );
};
