import React, { useState } from 'react';
import { X, UserPlus, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface NewPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPatientCreated: (id: string) => void;
}

export const NewPatientModal: React.FC<NewPatientModalProps> = ({
  isOpen,
  onClose,
  onPatientCreated,
}) => {
  const { addPatient } = useApp();

  const [formData, setFormData] = useState({
    fullName: '',
    dni: '',
    phone: '+54 9 11 ',
    email: '',
    address: '',
    city: 'CABA',
    birthDate: '1990-01-01',
    insuranceName: 'Particular',
    insurancePlan: 'Sin Cobertura',
    insuranceAffiliate: '',
    occupation: '',
    notes: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.dni.trim()) return;

    const newPat = addPatient({
      fullName: formData.fullName.trim(),
      dni: formData.dni.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      birthDate: formData.birthDate,
      healthInsurance: {
        name: formData.insuranceName,
        plan: formData.insurancePlan,
        affiliateNumber: formData.insuranceAffiliate || '-',
      },
      occupation: formData.occupation,
      notes: formData.notes,
    });

    onPatientCreated(newPat.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Nuevo Paciente</h2>
              <p className="text-xs text-slate-400">Registro de ficha óptica y datos de contacto</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300">Nombre y Apellido *</label>
              <input
                type="text"
                required
                placeholder="Ej: Sofía Valentina Herrera"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300">DNI / Documento *</label>
              <input
                type="text"
                required
                placeholder="Ej: 36.412.890"
                value={formData.dni}
                onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300">Teléfono Móvil (WhatsApp) *</label>
              <input
                type="text"
                required
                placeholder="+54 9 11 5555-5555"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300">Correo Electrónico</label>
              <input
                type="email"
                placeholder="paciente@ejemplo.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-slate-300">Domicilio</label>
              <input
                type="text"
                placeholder="Calle, número, piso y depto"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300">Localidad / Ciudad</label>
              <input
                type="text"
                placeholder="CABA"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Obra Social / Prepaga */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
              <Shield className="h-3.5 w-3.5" />
              <span>Cobertura Médica / Obra Social</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[11px] text-slate-400">Entidad</label>
                <select
                  value={formData.insuranceName}
                  onChange={(e) => setFormData({ ...formData, insuranceName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="Particular">Particular (Sin obra social)</option>
                  <option value="OSDE">OSDE</option>
                  <option value="Swiss Medical">Swiss Medical</option>
                  <option value="Galeno">Galeno</option>
                  <option value="Medifé">Medifé</option>
                  <option value="PAMI">PAMI</option>
                  <option value="IOMA">IOMA</option>
                  <option value="Omint">Omint</option>
                  <option value="Sancor Salud">Sancor Salud</option>
                  <option value="Otra">Otra Obra Social</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Plan</label>
                <input
                  type="text"
                  placeholder="Ej: 310 / Black / 220"
                  value={formData.insurancePlan}
                  onChange={(e) => setFormData({ ...formData, insurancePlan: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">N° de Afiliado</label>
                <input
                  type="text"
                  placeholder="Ej: 140921-02"
                  value={formData.insuranceAffiliate}
                  onChange={(e) => setFormData({ ...formData, insuranceAffiliate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Ocupación / Actividad visual</label>
            <input
              type="text"
              placeholder="Ej: Programador (8hs pantallas), Conductor profesional, etc."
              value={formData.occupation}
              onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Observaciones y antecedentes ópticos</label>
            <textarea
              rows={2}
              placeholder="Alergias, fotofobia, antecedentes de cirugía refractiva o preferencias especiales..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20"
            >
              Registrar Paciente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
