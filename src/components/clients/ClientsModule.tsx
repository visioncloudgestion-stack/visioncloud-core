import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  FilePlus,
  GitCompare,
  Phone,
  Mail,
  MapPin,
  Shield,
  Calendar,
  Eye,
  Wrench,
  Clock,
  Sparkles,
  MessageCircle,
  FileText,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Patient, Prescription } from '../../types';
import { formatDate, formatDiopter, formatAxis } from '../../utils/formatters';
import { NewPatientModal } from './NewPatientModal';
import { NewPrescriptionModal } from './NewPrescriptionModal';
import { ComparePrescriptionsModal } from './ComparePrescriptionsModal';

interface ClientsModuleProps {
  onStartOrderFromRx?: (patient: Patient, rx: Prescription) => void;
}

export const ClientsModule: React.FC<ClientsModuleProps> = ({ onStartOrderFromRx }) => {
  const { patients, setActiveModule } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    patients[0]?.id || ''
  );

  // Modals state
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const [isNewRxModalOpen, setIsNewRxModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Filtered patients
  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.dni.toLowerCase().includes(q) ||
      p.phone.includes(q) ||
      p.healthInsurance.name.toLowerCase().includes(q)
    );
  });

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) || filteredPatients[0];

  const currentRx = selectedPatient?.prescriptions?.find((r) => r.isCurrent) || selectedPatient?.prescriptions?.[0];
  const previousRx = selectedPatient?.prescriptions?.find((r) => !r.isCurrent) || selectedPatient?.prescriptions?.[1];

  const handleCreateOrder = (rx: Prescription) => {
    if (onStartOrderFromRx && selectedPatient) {
      onStartOrderFromRx(selectedPatient, rx);
    } else {
      setActiveModule('orders');
    }
  };

  return (
    <div className="flex h-full flex-col lg:flex-row overflow-hidden bg-slate-900/40">
      {/* Left Column: Patients List and Search */}
      <div className="w-full lg:w-80 flex-shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60">
        {/* Search & Actions Bar */}
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Directorio Pacientes
              </h1>
              <p className="text-[10px] text-slate-500">
                {patients.length} pacientes registrados
              </p>
            </div>
            <button
              onClick={() => setIsNewPatientModalOpen(true)}
              className="flex items-center gap-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 px-2.5 py-1 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Nuevo</span>
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por Nombre, DNI u Obra..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 py-1 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Patients Scrollable List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {filteredPatients.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No se encontraron pacientes para "{searchQuery}"
            </div>
          ) : (
            filteredPatients.map((patient) => {
              const isSelected = selectedPatient?.id === patient.id;
              const hasMultipleRx = (patient.prescriptions?.length || 0) >= 2;

              return (
                <div
                  key={patient.id}
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={`group relative p-3.5 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-500/10 border-l-4 border-cyan-400'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition ${
                          isSelected
                            ? 'bg-cyan-500 text-slate-950 font-black shadow-sm'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {patient.fullName
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {patient.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <span>DNI: {patient.dni}</span>
                          <span>•</span>
                          <span className="text-cyan-600 dark:text-cyan-400 font-medium">
                            {patient.healthInsurance.name}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {patient.prescriptions?.length || 0} Rx
                      </span>
                      {hasMultipleRx && (
                        <div className="text-[9px] text-cyan-600 dark:text-cyan-400 font-medium mt-0.5">
                          Historial
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Selected Patient Full File */}
      <div className="flex-1 overflow-y-auto p-5 lg:p-7 space-y-6">
        {selectedPatient ? (
          <>
            {/* Patient Header Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-600 text-base font-extrabold text-slate-950 shadow-md shadow-cyan-500/20">
                    {selectedPatient.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {selectedPatient.fullName}
                      </h2>
                      <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 border border-cyan-500/30">
                        DNI {selectedPatient.dni}
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {selectedPatient.healthInsurance.name} ({selectedPatient.healthInsurance.plan})
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {selectedPatient.phone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {selectedPatient.email || 'Sin correo'}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {selectedPatient.address}, {selectedPatient.city}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Patient actions: WhatsApp link */}
                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/${selectedPatient.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {selectedPatient.notes && (
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs text-slate-600 dark:border-slate-800/80 dark:bg-slate-900/60 dark:text-slate-300">
                  <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                    Observaciones clínicas:{' '}
                  </span>
                  {selectedPatient.notes}
                </div>
              )}
            </div>

            {/* Prescriptions Section Header & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <span>Historial de Graduaciones y Recetas</span>
                  <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[11px] font-bold text-cyan-400">
                    {selectedPatient.prescriptions?.length || 0}
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Fórmulas ópticas para Ojo Derecho e Izquierdo
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Button: Comparar con receta anterior */}
                <button
                  onClick={() => setIsCompareModalOpen(true)}
                  disabled={!previousRx}
                  title={
                    previousRx
                      ? 'Comparar receta actual con la anterior'
                      : 'Se requieren al menos 2 recetas para comparar'
                  }
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    previousRx
                      ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/20 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed opacity-60'
                  }`}
                >
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>Comparar con receta anterior</span>
                </button>

                {/* Button: Nueva Receta */}
                <button
                  onClick={() => setIsNewRxModalOpen(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition"
                >
                  <FilePlus className="h-3.5 w-3.5" />
                  <span>Nueva Receta</span>
                </button>
              </div>
            </div>

            {/* Prescriptions List Cards */}
            <div className="space-y-4">
              {selectedPatient.prescriptions && selectedPatient.prescriptions.length > 0 ? (
                selectedPatient.prescriptions.map((rx, idx) => {
                  return (
                    <div
                      key={rx.id}
                      className={`overflow-hidden rounded-2xl border transition-all ${
                        rx.isCurrent
                          ? 'border-cyan-500/40 bg-white dark:bg-slate-950 shadow-lg shadow-cyan-500/5'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40'
                      }`}
                    >
                      {/* Prescription Top Banner */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 p-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                              rx.isCurrent
                                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {rx.isCurrent ? 'Receta Vigente' : 'Receta Histórica'}
                          </span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {formatDate(rx.date)}
                          </span>
                          <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                            {rx.prescriptionUse} ({rx.lensType})
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right text-xs">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {rx.doctorName}
                            </span>
                            <span className="ml-1 text-[11px] text-slate-500">
                              ({rx.doctorLicense})
                            </span>
                          </div>

                          <button
                            onClick={() => handleCreateOrder(rx)}
                            className="flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-500 hover:bg-amber-500/20 transition"
                          >
                            <Wrench className="h-3 w-3" />
                            <span>Crear Orden de Taller</span>
                          </button>
                        </div>
                      </div>

                      {/* Optical Refracción Matrix Table */}
                      <div className="p-4 overflow-x-auto">
                        <table className="w-full text-center text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              <th className="py-2 text-left w-20">Ojo</th>
                              <th className="py-2">Esfera (Sph)</th>
                              <th className="py-2">Cilindro (Cyl)</th>
                              <th className="py-2">Eje (Axis)</th>
                              <th className="py-2">Adición (Add)</th>
                              <th className="py-2">DPI / DNP</th>
                              <th className="py-2">Altura (H)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                            {/* OD Row */}
                            <tr>
                              <td className="py-2.5 text-left font-sans font-extrabold text-cyan-600 dark:text-cyan-400">
                                OD
                              </td>
                              <td className="py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                {formatDiopter(rx.od.sphere)}
                              </td>
                              <td className="py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                {formatDiopter(rx.od.cylinder)}
                              </td>
                              <td className="py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                {formatAxis(rx.od.axis)}
                              </td>
                              <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                {rx.od.addition ? formatDiopter(rx.od.addition) : '-'}
                              </td>
                              <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                {rx.od.dnp} mm
                              </td>
                              <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                {rx.od.height ? `${rx.od.height} mm` : '-'}
                              </td>
                            </tr>

                            {/* OI Row */}
                            <tr>
                              <td className="py-2.5 text-left font-sans font-extrabold text-cyan-600 dark:text-cyan-400">
                                OI
                              </td>
                              <td className="py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                {formatDiopter(rx.oi.sphere)}
                              </td>
                              <td className="py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                {formatDiopter(rx.oi.cylinder)}
                              </td>
                              <td className="py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                {formatAxis(rx.oi.axis)}
                              </td>
                              <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                {rx.oi.addition ? formatDiopter(rx.oi.addition) : '-'}
                              </td>
                              <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                {rx.oi.dnp} mm
                              </td>
                              <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                {rx.oi.height ? `${rx.oi.height} mm` : '-'}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {rx.notes && (
                          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 italic">
                            Indicación médica: "{rx.notes}"
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-8 text-center">
                  <FileText className="mx-auto h-8 w-8 text-slate-400" />
                  <div className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    No hay recetas registradas para este paciente
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Carga la graduación oftalmológica para confeccionar armazones y cristales.
                  </p>
                  <button
                    onClick={() => setIsNewRxModalOpen(true)}
                    className="mt-3 inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                  >
                    <FilePlus className="h-3.5 w-3.5" />
                    <span>Cargar Primera Receta</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-500">
            Selecciona un paciente del directorio para ver su ficha completa.
          </div>
        )}
      </div>

      {/* Modals */}
      <NewPatientModal
        isOpen={isNewPatientModalOpen}
        onClose={() => setIsNewPatientModalOpen(false)}
        onPatientCreated={(newId) => setSelectedPatientId(newId)}
      />

      {selectedPatient && (
        <NewPrescriptionModal
          isOpen={isNewRxModalOpen}
          onClose={() => setIsNewRxModalOpen(false)}
          patientId={selectedPatient.id}
          patientName={selectedPatient.fullName}
        />
      )}

      {selectedPatient && currentRx && previousRx && (
        <ComparePrescriptionsModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          patientName={selectedPatient.fullName}
          currentRx={currentRx}
          previousRx={previousRx}
        />
      )}
    </div>
  );
};
