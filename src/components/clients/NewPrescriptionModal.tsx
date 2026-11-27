import React, { useState } from 'react';
import { X, FileText, Stethoscope, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LensType, PrescriptionUse, EyeMeasurement } from '../../types';

interface NewPrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
}

export const NewPrescriptionModal: React.FC<NewPrescriptionModalProps> = ({
  isOpen,
  onClose,
  patientId,
  patientName,
}) => {
  const { addPrescriptionToPatient } = useApp();

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [doctorName, setDoctorName] = useState('Dr. Federico Lanusse');
  const [doctorLicense, setDoctorLicense] = useState('M.N. 114.821');
  const [doctorClinic, setDoctorClinic] = useState('Hospital Alemán / Consultorio Oftalmológico');
  const [lensType, setLensType] = useState<LensType>('Oftálmica');
  const [prescriptionUse, setPrescriptionUse] = useState<PrescriptionUse>('Lejos');

  // Eye Right (OD)
  const [od, setOd] = useState<EyeMeasurement>({
    sphere: -2.00,
    cylinder: -0.50,
    axis: 90,
    addition: 0,
    dnp: 31.5,
    height: 19,
  });

  // Eye Left (OI)
  const [oi, setOi] = useState<EyeMeasurement>({
    sphere: -2.25,
    cylinder: -0.75,
    axis: 85,
    addition: 0,
    dnp: 31.5,
    height: 19,
  });

  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPrescriptionToPatient(patientId, {
      patientId,
      date,
      doctorName,
      doctorLicense,
      doctorClinic,
      lensType,
      prescriptionUse,
      od,
      oi,
      notes: notes || `Refracción ${prescriptionUse} indicada por ${doctorName}.`,
      isCurrent: true,
    });
    onClose();
  };

  // Helper to copy OD to OI
  const copyODtoOI = () => {
    setOi({ ...od });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Nueva Receta Oftálmica</h2>
              <p className="text-xs text-slate-400">
                Paciente: <span className="font-semibold text-cyan-400">{patientName}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-h-[78vh] overflow-y-auto pr-1">
          {/* Header Metadata: Doctor, License, Clinic, Date, Type */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="md:col-span-2">
              <label className="text-[11px] font-medium text-slate-400">Médico Oftalmólogo *</label>
              <div className="relative mt-1">
                <Stethoscope className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  required
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="Dr. Nombre Apellido"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400">Matrícula (M.N. / M.P.)</label>
              <input
                type="text"
                value={doctorLicense}
                onChange={(e) => setDoctorLicense(e.target.value)}
                placeholder="M.N. 12345"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400">Fecha de Receta</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[11px] font-medium text-slate-400">Clínica / Hospital / Consultorio</label>
              <input
                type="text"
                value={doctorClinic}
                onChange={(e) => setDoctorClinic(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400">Tipo de Lente</label>
              <select
                value={lensType}
                onChange={(e) => setLensType(e.target.value as LensType)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              >
                <option value="Oftálmica">Oftálmica (Aéreo)</option>
                <option value="Lente de Contacto">Lente de Contacto</option>
                <option value="Sol Graduado">Sol Graduado</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400">Uso Prescripto</label>
              <select
                value={prescriptionUse}
                onChange={(e) => setPrescriptionUse(e.target.value as PrescriptionUse)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              >
                <option value="Lejos">Lejos</option>
                <option value="Cerca">Cerca</option>
                <option value="Multifocal">Multifocal</option>
                <option value="Bifocal">Bifocal</option>
                <option value="Intermedia">Intermedia / Ocupacional</option>
              </select>
            </div>
          </div>

          {/* Refracción OD y OI Matrix Table */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Fórmula de Refracción (OD / OI)
                </span>
                <span className="text-[10px] text-slate-500">
                  (Valores dióptricos en pasos de 0.25D)
                </span>
              </div>
              <button
                type="button"
                onClick={copyODtoOI}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 font-medium underline underline-offset-2"
              >
                Copiar OD a OI
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                    <th className="py-2 text-left w-16">Ojo</th>
                    <th className="py-2">Esfera (Sph)</th>
                    <th className="py-2">Cilindro (Cyl)</th>
                    <th className="py-2">Eje (Axis)</th>
                    <th className="py-2">Adición (Add)</th>
                    <th className="py-2">DPI / DNP (mm)</th>
                    <th className="py-2">Altura (mm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                  {/* OD Row */}
                  <tr>
                    <td className="py-2.5 text-left font-sans font-bold text-cyan-400">
                      OD <span className="text-[10px] text-slate-500 font-normal">(Derecho)</span>
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.25"
                        min="-20"
                        max="20"
                        value={od.sphere}
                        onChange={(e) => setOd({ ...od, sphere: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.25"
                        min="-10"
                        max="10"
                        value={od.cylinder}
                        onChange={(e) => setOd({ ...od, cylinder: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="180"
                        value={od.axis}
                        onChange={(e) => setOd({ ...od, axis: parseInt(e.target.value) || 0 })}
                        className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        max="4"
                        value={od.addition || 0}
                        onChange={(e) => setOd({ ...od, addition: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.5"
                        min="20"
                        max="40"
                        value={od.dnp}
                        onChange={(e) => setOd({ ...od, dnp: parseFloat(e.target.value) || 31 })}
                        className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.5"
                        min="10"
                        max="35"
                        value={od.height || 18}
                        onChange={(e) => setOd({ ...od, height: parseFloat(e.target.value) || 18 })}
                        className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                  </tr>

                  {/* OI Row */}
                  <tr>
                    <td className="py-2.5 text-left font-sans font-bold text-cyan-400">
                      OI <span className="text-[10px] text-slate-500 font-normal">(Izquierdo)</span>
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.25"
                        min="-20"
                        max="20"
                        value={oi.sphere}
                        onChange={(e) => setOi({ ...oi, sphere: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.25"
                        min="-10"
                        max="10"
                        value={oi.cylinder}
                        onChange={(e) => setOi({ ...oi, cylinder: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="180"
                        value={oi.axis}
                        onChange={(e) => setOi({ ...oi, axis: parseInt(e.target.value) || 0 })}
                        className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        max="4"
                        value={oi.addition || 0}
                        onChange={(e) => setOi({ ...oi, addition: parseFloat(e.target.value) || 0 })}
                        className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.5"
                        min="20"
                        max="40"
                        value={oi.dnp}
                        onChange={(e) => setOi({ ...oi, dnp: parseFloat(e.target.value) || 31 })}
                        className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        step="0.5"
                        min="10"
                        max="35"
                        value={oi.height || 18}
                        onChange={(e) => setOi({ ...oi, height: parseFloat(e.target.value) || 18 })}
                        className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center text-slate-100 focus:border-cyan-500 focus:outline-none"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">
              Observaciones clínicas / Tratamientos sugeridos
            </label>
            <textarea
              rows={2}
              placeholder="Indicar si requiere filtro azul, antirreflejo multicapa, fotocromático o alto índice..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              Guardar Receta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
