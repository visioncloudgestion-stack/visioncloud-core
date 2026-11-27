import React, { useState } from 'react';
import { X, Wrench, Glasses, Calendar, DollarSign, UserCheck, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Patient, Prescription, OrderStatus, FrameMeasurements } from '../../types';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPatient?: Patient;
  initialRx?: Prescription;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  isOpen,
  onClose,
  initialPatient,
  initialRx,
}) => {
  const { patients, products, activeBranch, addWorkOrder } = useApp();

  const [selectedPatientId, setSelectedPatientId] = useState(
    initialPatient?.id || patients[0]?.id || ''
  );

  const currentPatient = patients.find((p) => p.id === selectedPatientId) || patients[0];

  const [selectedRxId, setSelectedRxId] = useState(
    initialRx?.id || currentPatient?.prescriptions?.[0]?.id || ''
  );

  const currentRx =
    currentPatient?.prescriptions?.find((r) => r.id === selectedRxId) ||
    currentPatient?.prescriptions?.[0];

  // Frame selection
  const [frameType, setFrameType] = useState<'Armazón de Stock' | 'Armazón Propio de Paciente'>(
    'Armazón de Stock'
  );
  const [selectedProductId, setSelectedProductId] = useState(
    products.filter((p) => p.category === 'Armazones' || p.category === 'Sol')[0]?.id || ''
  );
  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const [frameBrand, setFrameBrand] = useState(selectedProduct?.brand || 'Ray-Ban');
  const [frameModel, setFrameModel] = useState(selectedProduct?.model || 'Clubmaster RB3016');
  const [frameColor, setFrameColor] = useState(selectedProduct?.color || 'Negro con Dorado');

  const [measurements, setMeasurements] = useState<FrameMeasurements>({
    caliber: selectedProduct?.measurements?.caliber || 51,
    bridge: selectedProduct?.measurements?.bridge || 21,
    temple: selectedProduct?.measurements?.temple || 145,
    diagonal: selectedProduct?.measurements?.diagonal || 55,
    verticalB: selectedProduct?.measurements?.verticalB || 43,
  });

  // Lens selection
  const [lensCategory, setLensCategory] = useState('Monofocal Orgánico');
  const [lensMaterial, setLensMaterial] = useState<
    'Orgánico CR-39' | 'Policarbonato' | 'Alto Índice 1.67' | 'Trivex' | 'Mineral'
  >('Orgánico CR-39');
  const [lensTreatments, setLensTreatments] = useState<string[]>([
    'Filtro Luz Azul BlueProtect',
    'Antirreflejo Multicapa',
  ]);
  const [lensLab, setLensLab] = useState('Taller Interno Central');

  // Staff and dates
  const [sellerName, setSellerName] = useState('Martín Gómez');
  const [technicianName, setTechnicianName] = useState('Gabriel Varela');

  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split('T')[0];
  });

  // Financials
  const [totalAmount, setTotalAmount] = useState(250000);
  const [depositAmount, setDepositAmount] = useState(150000);
  const [paymentMethod, setPaymentMethod] = useState('Mercado Pago');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setFrameBrand(prod.brand);
      setFrameModel(prod.model);
      setFrameColor(prod.color);
      if (prod.measurements) {
        setMeasurements({ ...prod.measurements });
      }
      setTotalAmount(prod.salePrice + 60000); // Frame + estimated lenses
      setDepositAmount(Math.round((prod.salePrice + 60000) * 0.5));
    }
  };

  const handleTreatmentToggle = (treatment: string) => {
    setLensTreatments((prev) =>
      prev.includes(treatment) ? prev.filter((t) => t !== treatment) : [...prev, treatment]
    );
  };

  const balanceAmount = Math.max(0, totalAmount - depositAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPatient) return;

    const prescriptionSummary = currentRx
      ? `OD: ${currentRx.od.sphere} ${currentRx.od.cylinder}x${currentRx.od.axis}° | OI: ${currentRx.oi.sphere} ${currentRx.oi.cylinder}x${currentRx.oi.axis}°`
      : 'Graduación según orden';

    addWorkOrder({
      patientId: currentPatient.id,
      patientName: currentPatient.fullName,
      patientDni: currentPatient.dni,
      patientPhone: currentPatient.phone,
      patientEmail: currentPatient.email,
      prescriptionId: currentRx?.id || 'rx-manual',
      prescriptionSummary,
      branchId: activeBranch.id,
      branchName: activeBranch.name,
      frameType,
      frameBrand,
      frameModel,
      frameColor,
      frameMeasurements: measurements,
      lensCategory,
      lensMaterial,
      lensTreatments,
      lensLab,
      sellerName,
      technicianName,
      estimatedDeliveryDate,
      status: 'En laboratorio',
      totalAmount,
      depositAmount,
      balanceAmount,
      paymentMethod,
      notes,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-5 shadow-2xl animate-in zoom-in-95 cursor-default flex flex-col max-h-[88vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Nueva Orden de Trabajo (Taller Óptico)
              </h2>
              <p className="text-[11px] text-slate-400">
                Confección de cristales, calibrado y montaje en armazón
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3 space-y-3.5 overflow-y-auto pr-1 flex-1">
          {/* Section 1: Patient and Prescription */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <UserCheck className="h-3.5 w-3.5" />
              <span>1. Paciente y Receta Vinculada</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-slate-400">Paciente</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => {
                    setSelectedPatientId(e.target.value);
                    const pat = patients.find((p) => p.id === e.target.value);
                    if (pat?.prescriptions?.[0]) {
                      setSelectedRxId(pat.prescriptions[0].id);
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} - DNI {p.dni} ({p.healthInsurance.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400">Receta Oftálmica</label>
                <select
                  value={selectedRxId}
                  onChange={(e) => setSelectedRxId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  {currentPatient?.prescriptions && currentPatient.prescriptions.length > 0 ? (
                    currentPatient.prescriptions.map((rx) => (
                      <option key={rx.id} value={rx.id}>
                        {rx.date} - {rx.doctorName} ({rx.prescriptionUse} - {rx.lensType})
                      </option>
                    ))
                  ) : (
                    <option value="">Sin receta previa (Carga manual en taller)</option>
                  )}
                </select>
              </div>
            </div>

            {currentRx && (
              <div className="rounded-lg bg-slate-900 p-2.5 border border-slate-800 text-[11px] font-mono text-slate-300 flex items-center justify-between">
                <div>
                  <span className="text-amber-400 font-bold">OD:</span> {currentRx.od.sphere}{' '}
                  {currentRx.od.cylinder}x{currentRx.od.axis}° (DNP {currentRx.od.dnp}mm)
                </div>
                <div>
                  <span className="text-amber-400 font-bold">OI:</span> {currentRx.oi.sphere}{' '}
                  {currentRx.oi.cylinder}x{currentRx.oi.axis}° (DNP {currentRx.oi.dnp}mm)
                </div>
                {currentRx.od.addition ? (
                  <div className="text-cyan-400">Add: +{currentRx.od.addition}</div>
                ) : null}
              </div>
            )}
          </div>

          {/* Section 2: Frame and Measurements */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <Glasses className="h-3.5 w-3.5" />
                <span>2. Armazón y Medidas Técnicas (Calibre / Puente / Diagonal)</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFrameType('Armazón de Stock')}
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold transition ${
                    frameType === 'Armazón de Stock'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  De Stock
                </button>
                <button
                  type="button"
                  onClick={() => setFrameType('Armazón Propio de Paciente')}
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold transition ${
                    frameType === 'Armazón Propio de Paciente'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Propio del Paciente
                </button>
              </div>
            </div>

            {frameType === 'Armazón de Stock' && (
              <div>
                <label className="text-[11px] text-slate-400">Seleccionar del catálogo</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  {products
                    .filter((p) => p.category === 'Armazones' || p.category === 'Sol')
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.brand} {p.model} - {p.name} ({p.color})
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-400">Marca</label>
                <input
                  type="text"
                  value={frameBrand}
                  onChange={(e) => setFrameBrand(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Modelo</label>
                <input
                  type="text"
                  value={frameModel}
                  onChange={(e) => setFrameModel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Color</label>
                <input
                  type="text"
                  value={frameColor}
                  onChange={(e) => setFrameColor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Measurements inputs: Width (Caliber), Bridge, Diagonal, Height */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
              <div>
                <label className="text-[10px] text-slate-400 font-mono">Calibre A (mm)</label>
                <input
                  type="number"
                  value={measurements.caliber}
                  onChange={(e) =>
                    setMeasurements({ ...measurements, caliber: parseInt(e.target.value) || 50 })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono">Puente B (mm)</label>
                <input
                  type="number"
                  value={measurements.bridge}
                  onChange={(e) =>
                    setMeasurements({ ...measurements, bridge: parseInt(e.target.value) || 18 })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono">Diagonal ED (mm)</label>
                <input
                  type="number"
                  value={measurements.diagonal}
                  onChange={(e) =>
                    setMeasurements({ ...measurements, diagonal: parseInt(e.target.value) || 55 })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono">Altura B (mm)</label>
                <input
                  type="number"
                  value={measurements.verticalB}
                  onChange={(e) =>
                    setMeasurements({ ...measurements, verticalB: parseInt(e.target.value) || 40 })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono">Patilla (mm)</label>
                <input
                  type="number"
                  value={measurements.temple}
                  onChange={(e) =>
                    setMeasurements({ ...measurements, temple: parseInt(e.target.value) || 140 })
                  }
                  className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-center font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Lens & Treatments */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              3. Tipo de Cristal y Tratamientos Ópticos
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-400">Material de Cristal</label>
                <select
                  value={lensMaterial}
                  onChange={(e) => setLensMaterial(e.target.value as any)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  <option value="Orgánico CR-39">Orgánico CR-39 (Estándar)</option>
                  <option value="Policarbonato">Policarbonato (Alto Impacto / Delgado)</option>
                  <option value="Alto Índice 1.67">Alto Índice 1.67 (Ultradelgado)</option>
                  <option value="Trivex">Trivex (Máxima resistencia)</option>
                  <option value="Mineral">Mineral (Vidrio óptico)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400">Gama / Diseño</label>
                <input
                  type="text"
                  value={lensCategory}
                  onChange={(e) => setLensCategory(e.target.value)}
                  placeholder="Ej: Monofocal / Multifocal Varilux"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400">Laboratorio Destino</label>
                <select
                  value={lensLab}
                  onChange={(e) => setLensLab(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  <option value="Taller Interno Central">Taller Interno Central</option>
                  <option value="Laboratorio Essilor Argentina">Laboratorio Essilor Argentina</option>
                  <option value="Laboratorio Rodenstock">Laboratorio Rodenstock</option>
                  <option value="Laboratorio Óptico Córdoba">Laboratorio Óptico Córdoba</option>
                </select>
              </div>
            </div>

            {/* Treatments toggle chips */}
            <div>
              <label className="text-[11px] text-slate-400">Tratamientos adicionales</label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {[
                  'Filtro Luz Azul BlueProtect',
                  'Antirreflejo Multicapa Super Clean',
                  'Fotocromático Transitions Gen 8',
                  'Protección UV400',
                  'Tratamiento Antiestático',
                  'Biselado Cónico Especial',
                ].map((t) => {
                  const isChecked = lensTreatments.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTreatmentToggle(t)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        isChecked
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 4: Commercial & Dates */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <div>
              <label className="text-[11px] text-slate-400">Fecha Estimada de Entrega</label>
              <input
                type="date"
                value={estimatedDeliveryDate}
                onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Vendedor</label>
              <input
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Técnico Calibrador</label>
              <input
                type="text"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Medio Pago Seña</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              >
                <option value="Mercado Pago">Mercado Pago</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta de Débito">Tarjeta de Débito</option>
                <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                <option value="Transferencia Bancaria">Transferencia Bancaria</option>
              </select>
            </div>
          </div>

          {/* Financial summary: Total, Seña, Saldo */}
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-center">
            <div>
              <label className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Importe Total ($)
              </label>
              <input
                type="number"
                step="1000"
                value={totalAmount}
                onChange={(e) => setTotalAmount(parseInt(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-center font-bold text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Seña Recibida ($)
              </label>
              <input
                type="number"
                step="1000"
                value={depositAmount}
                onChange={(e) => setDepositAmount(parseInt(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-center font-bold text-sm text-emerald-400 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Saldo a Pagar al Retirar
              </label>
              <div className="mt-1 py-1.5 font-extrabold text-base text-amber-400">
                ${balanceAmount.toLocaleString('es-AR')}
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">
              Instrucciones técnicas de laboratorio / taller
            </label>
            <textarea
              rows={2}
              placeholder="Ej: Priorizar espesor de borde temporal, descentrado según pupilas, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none resize-none"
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
              className="rounded-lg bg-amber-500 hover:bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20"
            >
              Emitir Orden de Trabajo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
