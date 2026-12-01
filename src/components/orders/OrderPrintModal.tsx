import React, { useState } from 'react';
import { X, Printer, Receipt, FileText, Glasses, Cloud, CheckCircle2, MessageCircle } from 'lucide-react';
import { WorkOrder } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useApp } from '../../context/AppContext';

interface OrderPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: WorkOrder;
}

export const OrderPrintModal: React.FC<OrderPrintModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  const { storeSettings } = useApp();
  const [printFormat, setPrintFormat] = useState<'ticket' | 'a4'>('ticket');

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const whatsappMessage = encodeURIComponent(
    `¡Hola ${order.patientName.split(' ')[0]}! 👋 Te avisamos desde Óptica ${storeSettings.name} que tus anteojos (Orden ${order.id}) ya están listos para retirar 👓✨.\n\nSaldo pendiente a abonar: ${formatCurrency(order.balanceAmount)}.\n\nTe esperamos en ${storeSettings.address}. ¡Muchas gracias!`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 flex flex-col max-h-[90vh] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Printer className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Vista Previa de Impresión - {order.id}
              </h2>
              <p className="text-xs text-slate-400">
                Selecciona el formato térmico para mostrador o ficha técnica para taller
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Format Selector Tabs */}
        <div className="mt-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex gap-2">
            <button
              onClick={() => setPrintFormat('ticket')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                printFormat === 'ticket'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Receipt className="h-3.5 w-3.5" />
              <span>Ticket Térmico 80mm (Mostrador)</span>
            </button>
            <button
              onClick={() => setPrintFormat('a4')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                printFormat === 'a4'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Ficha Técnica A4 (Taller / Laboratorio)</span>
            </button>
          </div>

          <a
            href={`https://wa.me/${order.patientPhone.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Enviar WhatsApp</span>
          </a>
        </div>

        {/* Document Preview Container */}
        <div className="flex-1 overflow-y-auto py-4 flex justify-center bg-slate-950/60 rounded-xl my-3 p-4">
          {printFormat === 'ticket' ? (
            /* 80mm Thermal Receipt Preview */
            <div
              id="printable-ticket"
              className="w-[80mm] max-w-full bg-white text-slate-950 p-4 font-mono text-xs shadow-2xl rounded-sm border border-slate-300"
            >
              {/* Header */}
              <div className="text-center border-b border-dashed border-slate-400 pb-3">
                <div className="flex items-center justify-center gap-1.5 text-sm font-black tracking-tight uppercase">
                  <span>{storeSettings.name}</span>
                </div>
                <div className="text-[10px] font-sans font-bold text-slate-700">
                  {storeSettings.tagline}
                </div>
                <div className="text-[9px] mt-1 text-slate-600">
                  {storeSettings.address}{storeSettings.city ? ` • ${storeSettings.city}` : ''}
                </div>
                <div className="text-[9px] text-slate-600">
                  CUIT: {storeSettings.cuit} • {storeSettings.taxCondition}
                </div>
              </div>

              {/* Order Info */}
              <div className="py-2.5 border-b border-dashed border-slate-400 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span>ORDEN N°:</span>
                  <span className="font-bold text-xs">{order.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>FECHA INGRESO:</span>
                  <span>{formatDate(order.createdAt)}</span>
                </div>
                <div className="flex justify-between font-bold text-amber-800">
                  <span>ENTREGA ESTIMADA:</span>
                  <span>{formatDate(order.estimatedDeliveryDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span>VENDEDOR:</span>
                  <span>{order.sellerName}</span>
                </div>
              </div>

              {/* Client Info */}
              <div className="py-2.5 border-b border-dashed border-slate-400 text-[11px] space-y-0.5">
                <div className="font-bold text-xs">{order.patientName}</div>
                <div>DNI: {order.patientDni}</div>
                <div>TEL: {order.patientPhone}</div>
              </div>

              {/* Work Details */}
              <div className="py-2.5 border-b border-dashed border-slate-400 text-[10px] space-y-1.5">
                <div>
                  <span className="font-bold">ARMAZÓN: </span>
                  {order.frameBrand} {order.frameModel} ({order.frameColor})
                </div>
                <div>
                  <span className="font-bold">MEDIDAS: </span>
                  {order.frameMeasurements.caliber}-{order.frameMeasurements.bridge}-
                  {order.frameMeasurements.temple} (ED {order.frameMeasurements.diagonal}mm)
                </div>
                <div>
                  <span className="font-bold">CRISTALES: </span>
                  {order.lensCategory} ({order.lensMaterial})
                </div>
                <div>
                  <span className="font-bold">TRATAMIENTOS: </span>
                  {order.lensTreatments.join(', ')}
                </div>
                <div className="font-bold text-[10px] pt-1">
                  GRADUACIÓN:
                  <div className="text-[9px] font-normal">{order.prescriptionSummary}</div>
                </div>
              </div>

              {/* Financials */}
              <div className="py-3 border-b-2 border-slate-900 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>TOTAL DEL TRABAJO:</span>
                  <span className="font-bold">{formatCurrency(order.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-800">
                  <span>SEÑA ABONADA ({order.paymentMethod}):</span>
                  <span className="font-bold">-{formatCurrency(order.depositAmount)}</span>
                </div>
                <div className="flex justify-between text-sm font-black pt-1 border-t border-slate-900 mt-1">
                  <span>SALDO A PAGAR:</span>
                  <span className="text-base text-red-600">
                    {formatCurrency(order.balanceAmount)}
                  </span>
                </div>
              </div>

              {/* Simulated Barcode */}
              <div className="py-3 text-center">
                <div className="inline-block tracking-[3px] font-mono text-[9px] mb-1">
                  *{order.id}*
                </div>
                {/* SVG Barcode pattern */}
                <svg className="mx-auto h-8 w-48" viewBox="0 0 100 24" preserveAspectRatio="none">
                  <path
                    d="M2 0h2v24H2zm5 0h1v24H7zm3 0h3v24h-3zm5 0h1v24h-1zm3 0h2v24h-2zm4 0h1v24h-1zm3 0h3v24h-3zm5 0h2v24h-2zm4 0h1v24h-1zm3 0h4v24h-4zm6 0h1v24h-1zm3 0h2v24h-2zm4 0h3v24h-3zm5 0h1v24h-1zm3 0h2v24h-2zm4 0h1v24h-1zm3 0h4v24h-4zm6 0h2v24h-2zm4 0h1v24h-1zm3 0h3v24h-3zm5 0h2v24h-2zm4 0h1v24h-1z"
                    fill="currentColor"
                  />
                </svg>
                <div className="text-[8px] text-slate-500 mt-1">
                  CONSERVE ESTE TICKET PARA RETIRAR SU ENCARGO
                </div>
              </div>
            </div>
          ) : (
            /* Technical A4 Lab Work Sheet Preview */
            <div
              id="printable-a4"
              className="w-full bg-white text-slate-950 p-6 font-sans text-xs shadow-2xl rounded-sm border border-slate-300"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
                    <Glasses className="h-6 w-6" />
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight uppercase">{storeSettings.name}</h1>
                    <div className="text-[11px] font-bold text-slate-600">
                      ORDEN TÉCNICA DE LABORATORIO Y TALLER
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xl font-black font-mono text-amber-600">{order.id}</div>
                  <div className="text-[10px] text-slate-500">
                    Fecha: {formatDate(order.createdAt)} • Entrega:{' '}
                    <strong>{formatDate(order.estimatedDeliveryDate)}</strong>
                  </div>
                </div>
              </div>

              {/* Patient and Lab grid */}
              <div className="grid grid-cols-2 gap-4 py-3 border-b border-slate-200">
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Paciente</div>
                  <div className="font-bold text-sm">{order.patientName}</div>
                  <div className="text-[11px] text-slate-600">
                    DNI: {order.patientDni} • Tel: {order.patientPhone}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Sucursal Emisora: {order.branchName}
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Destino Técnico
                  </div>
                  <div className="font-bold text-sm">{order.lensLab}</div>
                  <div className="text-[11px] text-slate-600">
                    Técnico asignado: {order.technicianName}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Vendedor: {order.sellerName}
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="py-4 space-y-4">
                <div className="rounded-lg border-2 border-slate-900 p-3">
                  <div className="text-xs font-black uppercase tracking-wider mb-2">
                    Graduación Refracción a Calibrar:
                  </div>
                  <div className="font-mono text-sm bg-slate-100 p-2.5 rounded font-bold">
                    {order.prescriptionSummary}
                  </div>
                </div>

                {/* Measurements Box with Schematic */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                    <div className="text-[10px] font-bold text-slate-500">Armazón</div>
                    <div className="font-bold text-xs mt-1">
                      {order.frameBrand} {order.frameModel}
                    </div>
                    <div className="text-[11px] text-slate-600">{order.frameColor}</div>
                    <div className="text-[10px] text-amber-700 font-semibold mt-1">
                      {order.frameType}
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                    <div className="text-[10px] font-bold text-slate-500">
                      Cotas Técnicas de Aro
                    </div>
                    <div className="font-mono text-xs space-y-0.5 mt-1">
                      <div>Calibre A: <strong>{order.frameMeasurements.caliber} mm</strong></div>
                      <div>Puente B: <strong>{order.frameMeasurements.bridge} mm</strong></div>
                      <div>Diagonal ED: <strong>{order.frameMeasurements.diagonal} mm</strong></div>
                      <div>Altura B: <strong>{order.frameMeasurements.verticalB} mm</strong></div>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                    <div className="text-[10px] font-bold text-slate-500">Cristal y Tratamiento</div>
                    <div className="font-bold text-xs mt-1">{order.lensCategory}</div>
                    <div className="text-[11px] text-slate-600">{order.lensMaterial}</div>
                    <div className="text-[10px] text-slate-700 mt-1">
                      {order.lensTreatments.join(' • ')}
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {order.notes && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    <strong>Observaciones para el Taller: </strong>
                    {order.notes}
                  </div>
                )}
              </div>

              {/* Signatures */}
              <div className="mt-8 pt-6 border-t border-dashed border-slate-300 grid grid-cols-2 gap-8 text-center text-[10px] text-slate-500">
                <div>
                  <div className="border-b border-slate-400 w-48 mx-auto mb-1"></div>
                  <div>Firma Calibrador / Laboratorio</div>
                </div>
                <div>
                  <div className="border-b border-slate-400 w-48 mx-auto mb-1"></div>
                  <div>Control de Calidad / Entrega</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-3">
          <div className="text-xs text-slate-400">
            Formato actual: <span className="text-amber-400 font-semibold">{printFormat === 'ticket' ? 'Ticket 80mm' : 'Ficha A4'}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cerrar
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20"
            >
              <Printer className="h-4 w-4" />
              <span>Imprimir Comprobante</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
