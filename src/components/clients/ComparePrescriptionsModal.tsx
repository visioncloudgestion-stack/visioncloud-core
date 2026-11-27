import React from 'react';
import { X, GitCompare, ArrowRight, TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react';
import { Prescription } from '../../types';
import { formatDate, formatDiopter, formatAxis } from '../../utils/formatters';

interface ComparePrescriptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName: string;
  currentRx: Prescription;
  previousRx: Prescription;
}

export const ComparePrescriptionsModal: React.FC<ComparePrescriptionsModalProps> = ({
  isOpen,
  onClose,
  patientName,
  currentRx,
  previousRx,
}) => {
  if (!isOpen || !currentRx || !previousRx) return null;

  // Calculate Deltas for OD
  const odSphereDiff = currentRx.od.sphere - previousRx.od.sphere;
  const odCylDiff = currentRx.od.cylinder - previousRx.od.cylinder;
  const odAxisDiff = currentRx.od.axis - previousRx.od.axis;
  const odAddDiff = (currentRx.od.addition || 0) - (previousRx.od.addition || 0);

  // Calculate Deltas for OI
  const oiSphereDiff = currentRx.oi.sphere - previousRx.oi.sphere;
  const oiCylDiff = currentRx.oi.cylinder - previousRx.oi.cylinder;
  const oiAxisDiff = currentRx.oi.axis - previousRx.oi.axis;
  const oiAddDiff = (currentRx.oi.addition || 0) - (previousRx.oi.addition || 0);

  const renderDeltaChip = (diff: number, isAxis = false) => {
    if (diff === 0) {
      return (
        <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold bg-slate-800 text-slate-400">
          <Minus className="h-2.5 w-2.5" /> Sin cambio
        </span>
      );
    }

    const isPositive = diff > 0;
    const formatted = isAxis ? `${diff > 0 ? '+' : ''}${diff}°` : `${diff > 0 ? '+' : ''}${diff.toFixed(2)}D`;
    const isSignificant = Math.abs(diff) >= 0.75;

    return (
      <span
        className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
          isSignificant
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            : isPositive
            ? 'bg-cyan-500/20 text-cyan-300'
            : 'bg-indigo-500/20 text-indigo-300'
        }`}
      >
        {isPositive ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
        {formatted}
      </span>
    );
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
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
              <GitCompare className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Comparativa Histórica de Refracción
              </h2>
              <p className="text-[11px] text-slate-400">
                Paciente: <span className="font-semibold text-cyan-400">{patientName}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="mt-3 space-y-3.5 overflow-y-auto pr-1 flex-1">
          {/* Summary Alert */}
          <div className="flex items-start gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-xs text-cyan-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
            <div>
              <span className="font-bold">Evolución Clínica Detectada: </span>
              {odSphereDiff !== 0 || oiSphereDiff !== 0
                ? `Hubo variación refractiva en esfera (${odSphereDiff !== 0 ? `OD: ${formatDiopter(odSphereDiff)}D` : ''} ${oiSphereDiff !== 0 ? `OI: ${formatDiopter(oiSphereDiff)}D` : ''}). `
                : 'Graduación esférica estable. '}
              {odAddDiff > 0 || oiAddDiff > 0
                ? `Se registró un avance en la adición para visión cercana (+${Math.max(odAddDiff, oiAddDiff).toFixed(2)}D). Se recomienda ajuste en cristales multifocales.`
                : ''}
            </div>
          </div>

          {/* Side by side comparison cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card Left: Receta Anterior */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    Receta Anterior
                  </span>
                  <div className="mt-1 text-xs font-semibold text-slate-200">
                    {formatDate(previousRx.date)}
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-400">
                  <div>{previousRx.doctorName}</div>
                  <div className="text-[10px]">{previousRx.doctorLicense}</div>
                </div>
              </div>

              <div className="mt-3 text-xs space-y-3 font-mono">
                {/* OD */}
                <div className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
                  <div className="text-[10px] font-sans font-bold uppercase text-slate-400 mb-1">
                    Ojo Derecho (OD)
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center">
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Esfera</div>
                      <div className="font-bold text-slate-200">{formatDiopter(previousRx.od.sphere)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Cilindro</div>
                      <div className="font-bold text-slate-200">{formatDiopter(previousRx.od.cylinder)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Eje</div>
                      <div className="font-bold text-slate-200">{formatAxis(previousRx.od.axis)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Adición</div>
                      <div className="font-bold text-slate-200">
                        {previousRx.od.addition ? formatDiopter(previousRx.od.addition) : '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* OI */}
                <div className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
                  <div className="text-[10px] font-sans font-bold uppercase text-slate-400 mb-1">
                    Ojo Izquierdo (OI)
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center">
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Esfera</div>
                      <div className="font-bold text-slate-200">{formatDiopter(previousRx.oi.sphere)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Cilindro</div>
                      <div className="font-bold text-slate-200">{formatDiopter(previousRx.oi.cylinder)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Eje</div>
                      <div className="font-bold text-slate-200">{formatAxis(previousRx.oi.axis)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Adición</div>
                      <div className="font-bold text-slate-200">
                        {previousRx.oi.addition ? formatDiopter(previousRx.oi.addition) : '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300">Uso: </span>
                {previousRx.prescriptionUse} ({previousRx.lensType})
              </div>
            </div>

            {/* Card Right: Receta Actual */}
            <div className="rounded-xl border border-cyan-500/40 bg-slate-950/70 p-4 relative">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <span className="rounded bg-cyan-500/20 text-cyan-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border border-cyan-500/40">
                    Receta Actual (Vigente)
                  </span>
                  <div className="mt-1 text-xs font-semibold text-slate-100">
                    {formatDate(currentRx.date)}
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-400">
                  <div className="text-cyan-300 font-medium">{currentRx.doctorName}</div>
                  <div className="text-[10px]">{currentRx.doctorLicense}</div>
                </div>
              </div>

              <div className="mt-3 text-xs space-y-3 font-mono">
                {/* OD */}
                <div className="rounded-lg bg-cyan-500/5 p-2.5 border border-cyan-500/20">
                  <div className="flex items-center justify-between text-[10px] font-sans font-bold uppercase text-cyan-400 mb-1">
                    <span>Ojo Derecho (OD)</span>
                    <div className="flex items-center gap-1 font-normal font-mono">
                      <span>Var:</span>
                      {renderDeltaChip(odSphereDiff)}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center">
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Esfera</div>
                      <div className="font-bold text-cyan-200">{formatDiopter(currentRx.od.sphere)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Cilindro</div>
                      <div className="font-bold text-cyan-200">{formatDiopter(currentRx.od.cylinder)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Eje</div>
                      <div className="font-bold text-cyan-200">{formatAxis(currentRx.od.axis)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Adición</div>
                      <div className="font-bold text-cyan-200">
                        {currentRx.od.addition ? formatDiopter(currentRx.od.addition) : '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* OI */}
                <div className="rounded-lg bg-cyan-500/5 p-2.5 border border-cyan-500/20">
                  <div className="flex items-center justify-between text-[10px] font-sans font-bold uppercase text-cyan-400 mb-1">
                    <span>Ojo Izquierdo (OI)</span>
                    <div className="flex items-center gap-1 font-normal font-mono">
                      <span>Var:</span>
                      {renderDeltaChip(oiSphereDiff)}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center">
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Esfera</div>
                      <div className="font-bold text-cyan-200">{formatDiopter(currentRx.oi.sphere)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Cilindro</div>
                      <div className="font-bold text-cyan-200">{formatDiopter(currentRx.oi.cylinder)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Eje</div>
                      <div className="font-bold text-cyan-200">{formatAxis(currentRx.oi.axis)}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-sans text-slate-500">Adición</div>
                      <div className="font-bold text-cyan-200">
                        {currentRx.oi.addition ? formatDiopter(currentRx.oi.addition) : '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300">Uso: </span>
                {currentRx.prescriptionUse} ({currentRx.lensType})
              </div>
            </div>
          </div>

          {/* Variaciones detalladas tabla comparativa */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
            <div className="text-xs font-bold text-slate-200 mb-2">
              Resumen de Variaciones Parámetro por Parámetro
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-lg bg-slate-900 p-2 border border-slate-800">
                <div className="text-[10px] text-slate-400">OD Esfera</div>
                <div className="mt-1">{renderDeltaChip(odSphereDiff)}</div>
              </div>
              <div className="rounded-lg bg-slate-900 p-2 border border-slate-800">
                <div className="text-[10px] text-slate-400">OD Cilindro / Eje</div>
                <div className="mt-1 flex justify-center gap-1">
                  {renderDeltaChip(odCylDiff)}
                  {renderDeltaChip(odAxisDiff, true)}
                </div>
              </div>
              <div className="rounded-lg bg-slate-900 p-2 border border-slate-800">
                <div className="text-[10px] text-slate-400">OI Esfera</div>
                <div className="mt-1">{renderDeltaChip(oiSphereDiff)}</div>
              </div>
              <div className="rounded-lg bg-slate-900 p-2 border border-slate-800">
                <div className="text-[10px] text-slate-400">OI Cilindro / Eje</div>
                <div className="mt-1 flex justify-center gap-1">
                  {renderDeltaChip(oiCylDiff)}
                  {renderDeltaChip(oiAxisDiff, true)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-800 pt-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20"
          >
            Entendido / Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
