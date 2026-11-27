import React, { useState } from 'react';
import { X, Receipt, ShoppingCart, Wrench, Plus, Trash2, ShieldCheck, DollarSign } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InvoiceType, InvoiceItem, WorkOrder, Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface NewInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedOrder?: WorkOrder;
}

export const NewInvoiceModal: React.FC<NewInvoiceModalProps> = ({
  isOpen,
  onClose,
  preselectedOrder,
}) => {
  const { orders, products, activeBranch, createInvoice } = useApp();

  const [mode, setMode] = useState<'order' | 'counter'>(preselectedOrder ? 'order' : 'counter');

  // Client data
  const [clientName, setClientName] = useState(preselectedOrder?.patientName || 'Consumidor Final');
  const [clientDni, setClientDni] = useState(preselectedOrder?.patientDni || '00.000.000');
  const [clientAddress, setClientAddress] = useState('Av. Santa Fe 3420, CABA');
  const [clientTaxCondition, setClientTaxCondition] = useState<
    'Consumidor Final' | 'Monotributo' | 'Exento' | 'Resp. Inscripto'
  >('Consumidor Final');

  const [invoiceType, setInvoiceType] = useState<InvoiceType>('Factura B');
  const [posNumber] = useState(4);
  const [paymentMethod, setPaymentMethod] = useState<
    'Efectivo' | 'Tarjeta de Débito' | 'Tarjeta de Crédito' | 'Transferencia' | 'Mercado Pago'
  >('Mercado Pago');

  // Selected work order if mode is order
  const pendingOrders = orders.filter((o) => o.balanceAmount > 0 || !o.invoiceId);
  const [selectedOrderId, setSelectedOrderId] = useState(preselectedOrder?.id || pendingOrders[0]?.id || '');
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  // Counter items if mode is counter
  const [counterItems, setCounterItems] = useState<InvoiceItem[]>([
    {
      id: 'itm-1',
      description: 'Solución Multipropósito Renu Fresh 355ml Bausch+Lomb',
      quantity: 1,
      unitPrice: 18500,
      total: 18500,
    },
    {
      id: 'itm-2',
      description: 'Kit Premium Limpieza Antivaho + Paño Microfibra XL',
      quantity: 1,
      unitPrice: 8900,
      total: 8900,
    },
  ]);

  if (!isOpen) return null;

  const handleAddProductToCounter = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    setCounterItems((prev) => [
      ...prev,
      {
        id: `itm-${Date.now().toString(36)}`,
        description: `${prod.name} (${prod.brand} ${prod.model})`,
        quantity: 1,
        unitPrice: prod.salePrice,
        total: prod.salePrice,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    setCounterItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Calculate items based on mode
  let finalItems: InvoiceItem[] = [];
  if (mode === 'order' && selectedOrder) {
    finalItems = [
      {
        id: 'ot-frame',
        description: `Armazón ${selectedOrder.frameBrand} ${selectedOrder.frameModel} (${selectedOrder.frameColor})`,
        quantity: 1,
        unitPrice: Math.round(selectedOrder.totalAmount * 0.65),
        total: Math.round(selectedOrder.totalAmount * 0.65),
      },
      {
        id: 'ot-lenses',
        description: `Par Cristales ${selectedOrder.lensCategory} - Tratamientos: ${selectedOrder.lensTreatments.join(', ')}`,
        quantity: 1,
        unitPrice: Math.round(selectedOrder.totalAmount * 0.35),
        total: Math.round(selectedOrder.totalAmount * 0.35),
      },
    ];
  } else {
    finalItems = counterItems;
  }

  const rawTotal = finalItems.reduce((acc, i) => acc + i.total, 0);
  const vatRate = invoiceType === 'Factura C' ? 0 : 21;
  const subtotal = vatRate > 0 ? Math.round((rawTotal / (1 + vatRate / 100)) * 100) / 100 : rawTotal;
  const vatAmount = Math.round((rawTotal - subtotal) * 100) / 100;
  const total = rawTotal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (finalItems.length === 0) return;

    const randomNro = Math.floor(10000 + Math.random() * 90000);
    const invoiceNumber = `${posNumber.toString().padStart(4, '0')}-${randomNro.toString().padStart(8, '0')}`;
    const today = new Date().toISOString().split('T')[0];

    createInvoice({
      type: invoiceType,
      invoiceNumber,
      date: today,
      clientName: mode === 'order' && selectedOrder ? selectedOrder.patientName : clientName,
      clientDni: mode === 'order' && selectedOrder ? selectedOrder.patientDni : clientDni,
      clientAddress,
      clientTaxCondition,
      branchId: activeBranch.id,
      branchName: activeBranch.name,
      posNumber,
      paymentMethod,
      relatedWorkOrderId: mode === 'order' && selectedOrder ? selectedOrder.id : undefined,
      items: finalItems,
      subtotal,
      vatRate,
      vatAmount,
      total,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-5 shadow-2xl animate-in zoom-in-95 flex flex-col max-h-[88vh] overflow-hidden cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Emitir Comprobante Electrónico ARCA
              </h2>
              <p className="text-[11px] text-slate-400">
                Facturación fiscal autorizada en tiempo real mediante Web Service ARCA
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Selector: Factura de OT vs Factura de Mostrador */}
        <div className="mt-4 flex gap-2 border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setMode('counter')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              mode === 'counter'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Factura Rápida de Mostrador</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('order')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              mode === 'order'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Facturar Orden de Trabajo</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
          {/* Header Metadata: Tipo, Medio de Pago, Condición IVA */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <div>
              <label className="text-[11px] font-medium text-slate-400">Tipo de Comprobante</label>
              <select
                value={invoiceType}
                onChange={(e) => setInvoiceType(e.target.value as InvoiceType)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              >
                <option value="Factura B">Factura B (Consumidor Final)</option>
                <option value="Factura C">Factura C (Monotributo / Exento)</option>
                <option value="Nota de Crédito">Nota de Crédito</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400">Medio de Pago</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              >
                <option value="Mercado Pago">Mercado Pago (QR / Link)</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta de Débito">Tarjeta de Débito</option>
                <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                <option value="Transferencia">Transferencia Bancaria</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400">Condición Fiscal Receptor</label>
              <select
                value={clientTaxCondition}
                onChange={(e) => setClientTaxCondition(e.target.value as any)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              >
                <option value="Consumidor Final">Consumidor Final</option>
                <option value="Monotributo">Monotributo</option>
                <option value="Exento">Exento</option>
                <option value="Resp. Inscripto">Resp. Inscripto</option>
              </select>
            </div>
          </div>

          {/* Mode: Work Order Selection */}
          {mode === 'order' ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
              <label className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Seleccionar Orden de Trabajo a Facturar
              </label>
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} - {o.patientName} | {o.frameBrand} {o.frameModel} | Total: ${o.totalAmount.toLocaleString('es-AR')} (Saldo: ${o.balanceAmount.toLocaleString('es-AR')})
                  </option>
                ))}
              </select>

              {selectedOrder && (
                <div className="rounded-lg bg-slate-900 p-3 border border-slate-800 text-xs text-slate-300 grid grid-cols-2 gap-2">
                  <div>
                    <span className="font-semibold text-slate-400">Paciente: </span>
                    {selectedOrder.patientName} (DNI: {selectedOrder.patientDni})
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400">Estado OT: </span>
                    <span className="text-amber-400 font-bold">{selectedOrder.status}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400">Armazón: </span>
                    {selectedOrder.frameBrand} {selectedOrder.frameModel}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400">Cristales: </span>
                    {selectedOrder.lensCategory}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Mode: Counter Items */
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Artículos de Mostrador / Insumos
                </span>

                <div className="flex items-center gap-2">
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddProductToCounter(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="" disabled>
                      + Añadir producto del stock...
                    </option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.brand} {p.model} - ${p.salePrice.toLocaleString('es-AR')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                {counterItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                  >
                    <div className="flex-1 pr-3">
                      <div className="font-semibold text-slate-200">{item.description}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        Cant: {item.quantity} x {formatCurrency(item.unitPrice)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="font-mono font-bold text-emerald-400">
                        {formatCurrency(item.total)}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-slate-500 hover:text-red-400 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Client Details (for counter sale) */}
          {mode === 'counter' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <div>
                <label className="text-[11px] text-slate-400">Nombre del Comprador</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">DNI / CUIT</label>
                <input
                  type="text"
                  value={clientDni}
                  onChange={(e) => setClientDni(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Totals Summary */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <div>
                <div className="font-bold">Autorización Inmediata con ARCA</div>
                <div className="text-[10px] text-emerald-400/80">
                  Subtotal: {formatCurrency(subtotal)} • IVA (21%): {formatCurrency(vatAmount)}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-emerald-400">Total a Cobrar</div>
              <div className="text-xl font-extrabold text-emerald-400 font-mono">
                {formatCurrency(total)}
              </div>
            </div>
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
              className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20"
            >
              Emitir Factura Electrónica
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
