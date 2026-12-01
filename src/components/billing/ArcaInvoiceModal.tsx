import React from 'react';
import { X, Printer, ShieldCheck, Download, CheckCircle, FileCheck } from 'lucide-react';
import { Invoice } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useApp } from '../../context/AppContext';

interface ArcaInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
}

export const ArcaInvoiceModal: React.FC<ArcaInvoiceModalProps> = ({
  isOpen,
  onClose,
  invoice,
}) => {
  const { storeSettings } = useApp();
  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const letter = invoice.type === 'Factura B' ? 'B' : invoice.type === 'Factura C' ? 'C' : 'NC';
  const codeNumber = invoice.type === 'Factura B' ? '006' : invoice.type === 'Factura C' ? '011' : '008';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 flex flex-col max-h-[92vh] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <FileCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  Comprobante Electrónico ARCA / AFIP
                </h2>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/40">
                  CAE AUTORIZADO
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {invoice.type} N° {invoice.invoiceNumber} • Cliente: {invoice.clientName}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Invoice Printable View */}
        <div className="flex-1 overflow-y-auto py-4 bg-slate-950/60 rounded-xl my-3 p-4 flex justify-center">
          <div
            id="printable-a4"
            className="w-full max-w-2xl bg-white text-slate-950 p-6 font-sans text-xs shadow-2xl rounded-sm border-2 border-slate-900"
          >
            {/* Top Tag */}
            <div className="text-center font-bold tracking-widest text-[10px] text-slate-700 uppercase mb-2">
              ORIGINAL
            </div>

            {/* Header Box with Middle Letter Box */}
            <div className="relative border-2 border-slate-900 rounded-lg p-4 grid grid-cols-2 gap-4">
              {/* Center Letter Box */}
              <div className="absolute left-1/2 -top-1 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-white border-2 border-slate-900 rounded-lg flex flex-col items-center justify-center shadow-sm">
                <span className="text-2xl font-black">{letter}</span>
                <span className="text-[9px] font-mono font-bold text-slate-600">COD. {codeNumber}</span>
              </div>

              {/* Emisor Left */}
              <div className="pr-4 border-r border-slate-300">
                <div className="text-base font-black tracking-tight text-slate-950">
                  {storeSettings.legalName || storeSettings.name.toUpperCase()}
                </div>
                <div className="text-[10px] text-slate-700 font-semibold mt-0.5">
                  {storeSettings.tagline}
                </div>
                <div className="text-[10px] text-slate-600 mt-1">
                  Domicilio: {storeSettings.address}{storeSettings.city ? `, ${storeSettings.city}` : ''}
                </div>
                <div className="text-[10px] text-slate-600">
                  Local Emisor: {storeSettings.name}
                </div>
                <div className="mt-2 text-[10px] font-bold text-slate-800">
                  Condición frente al IVA: {storeSettings.taxCondition.toUpperCase()}
                </div>
              </div>

              {/* Emisor Right: Factura, Pto Vta, CUIT */}
              <div className="pl-4">
                <div className="text-base font-black uppercase text-slate-900">
                  {invoice.type.toUpperCase()}
                </div>
                <div className="font-mono text-xs font-bold text-slate-800 mt-1">
                  Punto de Venta: {invoice.posNumber.toString().padStart(4, '0')} Comp. Nro:{' '}
                  {invoice.invoiceNumber.split('-')[1]}
                </div>
                <div className="text-[11px] text-slate-700 mt-0.5">
                  Fecha de Emisión: <strong>{formatDate(invoice.date)} - {invoice.time}</strong>
                </div>
                <div className="text-[10px] text-slate-700 mt-2">
                  CUIT: <strong>{storeSettings.cuit}</strong>
                </div>
                <div className="text-[10px] text-slate-700">
                  Ingresos Brutos: <strong>{storeSettings.iibb}</strong>
                </div>
                <div className="text-[10px] text-slate-700">
                  Fecha Inicio de Actividades: <strong>{storeSettings.activityStartDate}</strong>
                </div>
              </div>
            </div>

            {/* Receptor Data Box */}
            <div className="mt-3 border border-slate-400 rounded-lg p-3 text-[11px] bg-slate-50/60 grid grid-cols-2 gap-2">
              <div>
                <div>
                  <span className="font-bold text-slate-700">DNI / CUIT: </span>
                  <span className="font-mono font-bold">{invoice.clientDni}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700">Apellido y Nombre / Razón Social: </span>
                  <span className="font-bold">{invoice.clientName}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700">Domicilio: </span>
                  <span>{invoice.clientAddress || 'Ciudad Autónoma de Buenos Aires'}</span>
                </div>
              </div>

              <div>
                <div>
                  <span className="font-bold text-slate-700">Condición frente al IVA: </span>
                  <strong>{invoice.clientTaxCondition}</strong>
                </div>
                <div>
                  <span className="font-bold text-slate-700">Condición de Venta: </span>
                  <span>{invoice.paymentMethod}</span>
                </div>
                {invoice.relatedWorkOrderId && (
                  <div>
                    <span className="font-bold text-emerald-800">Orden de Taller Vinculada: </span>
                    <span className="font-mono font-bold text-emerald-700">
                      {invoice.relatedWorkOrderId}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Invoiced Items Table */}
            <div className="mt-3 overflow-hidden border border-slate-900 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold">
                    <th className="py-1.5 px-3">Código</th>
                    <th className="py-1.5 px-3">Descripción / Detalle del Producto o Servicio</th>
                    <th className="py-1.5 px-3 text-center">Cant.</th>
                    <th className="py-1.5 px-3 text-right">Precio Unit.</th>
                    <th className="py-1.5 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {invoice.items.map((item, idx) => (
                    <tr key={item.id} className="text-[11px]">
                      <td className="py-2 px-3 font-mono text-[10px] text-slate-500">
                        ITM-0{idx + 1}
                      </td>
                      <td className="py-2 px-3 font-medium">{item.description}</td>
                      <td className="py-2 px-3 text-center font-mono">{item.quantity}</td>
                      <td className="py-2 px-3 text-right font-mono">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="mt-3 flex justify-end">
              <div className="w-64 space-y-1 text-xs border border-slate-300 rounded-lg p-2.5 bg-slate-50">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Neto Gravado:</span>
                  <span className="font-mono">{formatCurrency(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>IVA ({invoice.vatRate}%):</span>
                  <span className="font-mono">{formatCurrency(invoice.vatAmount)}</span>
                </div>
                <div className="flex justify-between border-t-2 border-slate-900 pt-1 text-sm font-black text-slate-950">
                  <span>IMPORTE TOTAL:</span>
                  <span className="font-mono">{formatCurrency(invoice.total)}</span>
                </div>
              </div>
            </div>

            {/* ARCA Official Footer with Simulated QR & CAE */}
            <div className="mt-4 border-2 border-slate-900 rounded-lg p-3 flex items-center justify-between gap-4 bg-slate-50">
              {/* QR Code Simulado */}
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 bg-white p-1 border border-slate-400 rounded shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full" viewBox="0 0 33 33" fill="none">
                    <rect width="33" height="33" fill="white"/>
                    <rect x="2" y="2" width="7" height="7" fill="black"/>
                    <rect x="4" y="4" width="3" height="3" fill="white"/>
                    <rect x="24" y="2" width="7" height="7" fill="black"/>
                    <rect x="26" y="4" width="3" height="3" fill="white"/>
                    <rect x="2" y="24" width="7" height="7" fill="black"/>
                    <rect x="4" y="26" width="3" height="3" fill="white"/>
                    <rect x="11" y="4" width="2" height="5" fill="black"/>
                    <rect x="15" y="2" width="3" height="2" fill="black"/>
                    <rect x="14" y="8" width="5" height="2" fill="black"/>
                    <rect x="2" y="11" width="3" height="4" fill="black"/>
                    <rect x="7" y="14" width="4" height="2" fill="black"/>
                    <rect x="13" y="13" width="7" height="7" fill="black"/>
                    <rect x="15" y="15" width="3" height="3" fill="white"/>
                    <rect x="24" y="11" width="4" height="4" fill="black"/>
                    <rect x="22" y="17" width="5" height="3" fill="black"/>
                    <rect x="11" y="22" width="4" height="3" fill="black"/>
                    <rect x="17" y="24" width="5" height="2" fill="black"/>
                    <rect x="24" y="24" width="7" height="7" fill="black"/>
                    <rect x="26" y="26" width="3" height="3" fill="white"/>
                  </svg>
                </div>

                <div>
                  <div className="text-[11px] font-black text-slate-900 tracking-wider">
                    ARCA | AFIP
                  </div>
                  <div className="text-[9px] text-slate-600 font-semibold">
                    Comprobante Autorizado Electrónicamente
                  </div>
                  <div className="text-[8px] text-slate-500 mt-0.5">
                    Régimen de Emisión de Comprobantes en Línea RG 4291
                  </div>
                </div>
              </div>

              {/* CAE and Vto CAE */}
              <div className="text-right font-mono text-xs">
                <div>
                  <span className="font-sans font-bold text-slate-700 text-[11px]">CAE Nº: </span>
                  <span className="font-bold text-slate-950 text-sm tracking-wider">
                    {invoice.cae}
                  </span>
                </div>
                <div className="mt-0.5">
                  <span className="font-sans text-slate-600 text-[11px]">Fecha de Vto. de CAE: </span>
                  <strong className="text-slate-900">{formatDate(invoice.caeVto)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-3">
          <div className="text-xs text-slate-400">
            Comprobante fiscal con validez legal tributaria en República Argentina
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
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20"
            >
              <Printer className="h-4 w-4" />
              <span>Imprimir Factura ARCA</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
