import React, { useState } from 'react';
import { X, Building2, Plus, Sparkles, CheckCircle2, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AddBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddBranchModal: React.FC<AddBranchModalProps> = ({ isOpen, onClose }) => {
  const { addBranch, isMultiBranch, setIsMultiBranch, branches } = useApp();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('CABA');
  const [phone, setPhone] = useState('+54 11 ');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addBranch({
      name: name.trim(),
      code: code.trim().toUpperCase() || `SUC-0${branches.length + 1}`,
      address: address.trim() || 'Dirección comercial',
      city: city.trim() || 'CABA',
      phone: phone.trim() || '+54 11 0000-0000',
      isMain: false,
    });

    onClose();
  };

  const handleEnableDemoMultiBranch = () => {
    setIsMultiBranch(true);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl animate-in zoom-in-95 cursor-default space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                {isMultiBranch ? 'Nueva Sucursal' : 'Habilitar Modo Multisucursal'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {isMultiBranch
                  ? 'Registrar un nuevo punto de venta o depósito'
                  : 'Expandir de Comercio Único a múltiples locales'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Informative Callout if currently Single Store */}
        {!isMultiBranch && (
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-300 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>Tu óptica opera en modo Local Único</span>
            </div>
            <p className="text-[11px] text-indigo-300/90 leading-relaxed">
              Actualmente todas las tablas y pantallas están simplificadas para un solo comercio. Al
              agregar una segunda sucursal o depósito, el sistema activará automáticamente el
              selector de locales en el menú superior y las transferencias de stock entre sucursales.
            </p>
          </div>
        )}

        {/* Form to create branch */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Nombre de la nueva sucursal *
            </label>
            <input
              type="text"
              required
              placeholder="ej: Sucursal Belgrano, Depósito Palermo..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Código identificador
              </label>
              <input
                type="text"
                placeholder="ej: SUC-02"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-mono font-bold text-indigo-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Ciudad / Localidad
              </label>
              <input
                type="text"
                placeholder="CABA, Córdoba..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Dirección física
              </label>
              <input
                type="text"
                placeholder="Av. Cabildo 2180"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Teléfono de atención
              </label>
              <input
                type="text"
                placeholder="+54 11 4781-4450"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-800">
            {!isMultiBranch ? (
              <button
                type="button"
                onClick={handleEnableDemoMultiBranch}
                className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 underline"
              >
                Cargar sucursales de prueba
              </button>
            ) : (
              <div className="text-[10px] text-slate-500">
                {branches.length} sucursales activas
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-4 py-1.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Crear Sucursal</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
