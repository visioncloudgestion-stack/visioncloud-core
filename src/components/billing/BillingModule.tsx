import React, { useState } from 'react';
import {
  Receipt,
  Plus,
  Search,
  Printer,
  ShieldCheck,
  TrendingUp,
  CreditCard,
  DollarSign,
  Smartphone,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  FileCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Invoice, InvoiceType, CashMovement } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ArcaInvoiceModal } from './ArcaInvoiceModal';
import { NewInvoiceModal } from './NewInvoiceModal';

export const BillingModule: React.FC = () => {
  const { invoices, cashMovements, activeBranch } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isNewInvoiceModalOpen, setIsNewInvoiceModalOpen] = useState(false);

  // Financial statistics
  const totalBilled = invoices.reduce((acc, inv) => acc + inv.total, 0);

  const totalCash = cashMovements
    .filter((c) => c.type === 'INGRESO' && c.paymentMethod === 'Efectivo')
    .reduce((acc, c) => acc + c.amount, 0);

  const totalMP = cashMovements
    .filter((c) => c.type === 'INGRESO' && c.paymentMethod.includes('Mercado Pago'))
    .reduce((acc, c) => acc + c.amount, 0);

  const totalCards = cashMovements
    .filter((c) => c.type === 'INGRESO' && (c.paymentMethod.includes('Tarjeta') || c.paymentMethod.includes('Transferencia')))
    .reduce((acc, c) => acc + c.amount, 0);

  // Filtered invoices
  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      inv.invoiceNumber.toLowerCase().includes(q) ||
      inv.clientName.toLowerCase().includes(q) ||
      inv.clientDni.includes(q) ||
      inv.cae.includes(q);

    const matchType = filterType === 'ALL' || inv.type === filterType;
    return matchQuery && matchType;
  });

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-slate-900/30 p-3 sm:p-4 space-y-3">
      {/* Module Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Facturación Electrónica y Caja Diaria
            </h1>
            <span className="rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.2 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="h-2.5 w-2.5" /> ARCA Conectado
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Emisión de Facturas B, C y Notas de Crédito autorizadas por CAE en tiempo real
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsNewInvoiceModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Emitir Comprobante ARCA</span>
          </button>
        </div>
      </div>

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* Card 1: Total Billed */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 sm:p-3 shadow-sm">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Facturación del Período</span>
            <div className="p-1 rounded-md bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-1 text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
            {formatCurrency(totalBilled)}
          </div>
          <div className="mt-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
            {invoices.length} comprobantes con CAE
          </div>
        </div>

        {/* Card 2: Efectivo en Caja */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 sm:p-3 shadow-sm">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Efectivo en Caja Chica</span>
            <div className="p-1 rounded-md bg-cyan-500/10 text-cyan-400">
              <DollarSign className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-1 text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
            {formatCurrency(totalCash)}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-500">
            Disponible para arqueo de caja
          </div>
        </div>

        {/* Card 3: Mercado Pago / QR */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 sm:p-3 shadow-sm">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Mercado Pago / QR</span>
            <div className="p-1 rounded-md bg-sky-500/10 text-sky-400">
              <Smartphone className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-1 text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
            {formatCurrency(totalMP)}
          </div>
          <div className="mt-0.5 text-[10px] text-sky-600 dark:text-sky-400 font-semibold">
            Acreditación inmediata
          </div>
        </div>

        {/* Card 4: Tarjetas y Transferencias */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 sm:p-3 shadow-sm">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Débito / Crédito / Transf.</span>
            <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400">
              <CreditCard className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-1 text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
            {formatCurrency(totalCards)}
          </div>
          <div className="mt-0.5 text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
            Terminal POS y CBU banco
          </div>
        </div>
      </div>

      {/* Main Grid: Invoices Table (Left) + Recent Cash Box Movements (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        {/* Left 2 Cols: Invoices List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <Receipt className="h-4 w-4 text-emerald-400" />
              <span>Comprobantes Fiscales Emitidos ({filteredInvoices.length})</span>
            </h2>

            {/* Filter Types */}
            <div className="flex items-center gap-1.5">
              {['ALL', 'Factura B', 'Factura C', 'Nota de Crédito'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    filterType === t
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {t === 'ALL' ? 'Todos' : t}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nro de factura, cliente, DNI o CAE..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {/* Table Container */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-4">Comprobante</th>
                    <th className="py-2.5 px-4">Fecha</th>
                    <th className="py-2.5 px-4">Cliente / Receptor</th>
                    <th className="py-2.5 px-4">Medio Pago</th>
                    <th className="py-2.5 px-4">Total</th>
                    <th className="py-2.5 px-4 text-right">ARCA CAE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoice(inv)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-900/50 cursor-pointer transition"
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100">
                          {inv.type}
                        </div>
                        <div className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                          {inv.invoiceNumber}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                        {formatDate(inv.date)}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {inv.clientName}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          DNI/CUIT: {inv.clientDni} • {inv.clientTaxCondition}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                          {inv.paymentMethod}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono font-extrabold text-slate-900 dark:text-slate-100">
                        {formatCurrency(inv.total)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedInvoice(inv);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                        >
                          <FileCheck className="h-3 w-3" />
                          <span>Ver ARCA</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Caja Diaria y Arqueo */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
            <Wallet className="h-4 w-4 text-emerald-400" />
            <span>Arqueo y Movimientos de Caja</span>
          </h2>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Caja {activeBranch.name.split(' ')[0]}
                </div>
                <div className="text-[10px] text-slate-500">
                  Estado: Abierta • Responsable: Martín Gómez
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 animate-pulse">
                Activa
              </span>
            </div>

            {/* List of cash movements */}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {cashMovements.map((mov) => {
                const isIngreso = mov.type === 'INGRESO';

                return (
                  <div
                    key={mov.id}
                    className="flex items-start justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <div
                        className={`p-1 rounded-lg mt-0.5 ${
                          isIngreso
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {isIngreso ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {mov.concept}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                          <span>{mov.time}</span>
                          <span>•</span>
                          <span>{mov.paymentMethod}</span>
                          <span>•</span>
                          <span className="text-emerald-500">{mov.category}</span>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`font-mono font-bold ${
                        isIngreso
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-500 dark:text-rose-400'
                      }`}
                    >
                      {isIngreso ? '+' : '-'}
                      {formatCurrency(mov.amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <NewInvoiceModal
        isOpen={isNewInvoiceModalOpen}
        onClose={() => setIsNewInvoiceModalOpen(false)}
      />

      {selectedInvoice && (
        <ArcaInvoiceModal
          isOpen={!!selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          invoice={selectedInvoice}
        />
      )}
    </div>
  );
};
