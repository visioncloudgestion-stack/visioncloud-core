import React, { useState } from 'react';
import { X, ArrowRightLeft, Building, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';

interface TransferStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

export const TransferStockModal: React.FC<TransferStockModalProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const { branches, transferStock, activeBranch } = useApp();

  const [fromBranchId, setFromBranchId] = useState(activeBranch.id);
  const otherBranches = branches.filter((b) => b.id !== fromBranchId);
  const [toBranchId, setToBranchId] = useState(otherBranches[0]?.id || branches[1]?.id || '');
  const [quantity, setQuantity] = useState(1);

  if (!isOpen || !product) return null;

  const availableOriginStock = product.stockByBranch[fromBranchId] || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0 || quantity > availableOriginStock) return;

    transferStock(product.id, fromBranchId, toBranchId, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Transferencia entre Sucursales</h2>
              <p className="text-xs text-slate-400">
                {product.brand} {product.model} ({product.code})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-slate-400">Sucursal de Origen</label>
              <select
                value={fromBranchId}
                onChange={(e) => {
                  setFromBranchId(e.target.value);
                  const newOthers = branches.filter((b) => b.id !== e.target.value);
                  if (newOthers[0]) setToBranchId(newOthers[0].id);
                }}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} (Disp: {product.stockByBranch[b.id] || 0})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-400">Sucursal de Destino</label>
              <select
                value={toBranchId}
                onChange={(e) => setToBranchId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              >
                {branches
                  .filter((b) => b.id !== fromBranchId)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} (Actual: {product.stockByBranch[b.id] || 0})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-300">Cantidad a transferir</div>
              <div className="text-[11px] text-slate-500">
                Disponibles en origen: <strong className="text-indigo-400">{availableOriginStock} u.</strong>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max={availableOriginStock}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-center font-mono font-bold text-sm text-indigo-300 focus:border-indigo-500 focus:outline-none"
              />
              <span className="text-xs text-slate-400 font-semibold">unidades</span>
            </div>
          </div>

          {availableOriginStock === 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/30 p-2.5 text-xs text-rose-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>No hay stock disponible en la sucursal de origen seleccionada.</span>
            </div>
          )}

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
              disabled={availableOriginStock === 0 || quantity <= 0}
              className="rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/20"
            >
              Confirmar Transferencia
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
