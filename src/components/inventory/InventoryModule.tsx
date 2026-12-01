import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  AlertTriangle,
  ArrowRightLeft,
  Glasses,
  Sun,
  Sparkles,
  Droplet,
  Package,
  TrendingUp,
  MapPin,
  Building,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Trash2,
  Globe,
  X,
  Lock,
  Unlock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { NewProductModal } from './NewProductModal';
import { TransferStockModal } from './TransferStockModal';
import { AddBranchModal } from '../common/AddBranchModal';

export const InventoryModule: React.FC = () => {
  const {
    products,
    activeBranch,
    branches,
    isMultiBranch,
    updateProductStock,
    toggleProductWebVisibility,
    deleteProduct,
    isAdmin,
    setIsPinModalOpen,
    lockAdminMode,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  // Modals
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [productToTransfer, setProductToTransfer] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isAddBranchModalOpen, setIsAddBranchModalOpen] = useState(false);

  // Categories
  const categories = [
    { id: 'ALL', label: 'Todo el Stock' },
    { id: 'Armazones', label: 'Armazones Receta' },
    { id: 'Sol', label: 'Anteojos de Sol' },
    { id: 'Cristales', label: 'Cristales de Stock' },
    { id: 'Lentes de Contacto', label: 'Lentes de Contacto' },
    { id: 'Líquidos', label: 'Líquidos y Gotas' },
    { id: 'Accesorios', label: 'Accesorios y Varios' },
  ];

  // Filtering
  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      p.code.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.model.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q);

    const matchCategory = selectedCategory === 'ALL' || p.category === selectedCategory;

    const currentBranchStock = p.stockByBranch[activeBranch.id] || 0;
    const isLow = currentBranchStock <= p.minStock;

    if (onlyLowStock) {
      return matchQuery && matchCategory && isLow;
    }

    return matchQuery && matchCategory;
  });

  // Calculate metrics for active branch
  const branchValuation = products.reduce((acc, p) => {
    const stock = p.stockByBranch[activeBranch.id] || 0;
    return acc + stock * p.salePrice;
  }, 0);

  const branchTotalUnits = products.reduce((acc, p) => {
    return acc + (p.stockByBranch[activeBranch.id] || 0);
  }, 0);

  const lowStockProductsCount = products.filter((p) => {
    const stock = p.stockByBranch[activeBranch.id] || 0;
    return stock <= p.minStock;
  }).length;

  const publishedProductsCount = products.filter((p) => p.isActiveWeb !== false).length;

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-slate-900/30 p-3 sm:p-4 space-y-3">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              {isMultiBranch ? 'Inventario Multisucursal y Control de Stock' : 'Control de Inventario y Stock'}
            </h1>
            <span className="rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.2 text-[10px] font-bold border border-indigo-500/30 flex items-center gap-1">
              {isMultiBranch ? <MapPin className="h-2.5 w-2.5" /> : <Building className="h-2.5 w-2.5" />}
              {activeBranch.name} {!isMultiBranch && '• Local Único'}
            </span>
            {!isMultiBranch && (
              <button
                type="button"
                onClick={() => setIsAddBranchModalOpen(true)}
                className="text-[10px] text-slate-400 hover:text-indigo-400 underline font-medium"
              >
                ¿Abrís otra sucursal?
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Monitoreo en tiempo real de armazones, cristales, soluciones y reposiciones
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!isAdmin ? (
            <button
              type="button"
              onClick={() => setIsPinModalOpen(true)}
              title="Los empleados ven solo precios de venta. Hacé clic para desbloquear costos con PIN de dueño."
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-bold text-amber-400 transition"
            >
              <Lock className="h-3 w-3" />
              <span>Lista de Precios (Costos ocultos)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={lockAdminMode}
              title="Estás viendo costos de dueño. Clic para volver a Modo Vendedor."
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-bold text-emerald-400 transition"
            >
              <Unlock className="h-3 w-3" />
              <span>Vista Admin • Ocultar Costos</span>
            </button>
          )}
          <button
            onClick={() => setIsNewProductModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nuevo Producto</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* Metric 1: Valuation (Admin only) or Published Web Catalog (Seller mode) */}
        {isAdmin ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 sm:p-3 shadow-sm">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{isMultiBranch ? `Valorización Stock (${activeBranch.code})` : 'Valorización Total Stock'}</span>
              <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400">
                <TrendingUp className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-1 text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
              {formatCurrency(branchValuation)}
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              {isMultiBranch ? 'Precio de venta al público en esta sucursal' : 'Valor comercial del inventario en local'}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 sm:p-3 shadow-sm">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Vidriera Web Activa</span>
              <div className="p-1 rounded-md bg-rose-500/10 text-rose-400">
                <Globe className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-1 text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
              {publishedProductsCount} artículos
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              Disponibles en lista de precios y catálogo online
            </div>
          </div>
        )}

        {/* Metric 2: Total Units */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 sm:p-3 shadow-sm">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Unidades en Mostrador</span>
            <div className="p-1 rounded-md bg-cyan-500/10 text-cyan-400">
              <Package className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-1 text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
            {branchTotalUnits} unidades
          </div>
          <div className="mt-0.5 text-[10px] text-cyan-600 dark:text-cyan-400 font-semibold">
            {products.length} modelos activos registrados
          </div>
        </div>

        {/* Metric 3: Low stock alerts */}
        <div
          onClick={() => setOnlyLowStock(!onlyLowStock)}
          className={`rounded-xl border p-2.5 sm:p-3 shadow-sm cursor-pointer transition ${
            onlyLowStock
              ? 'border-amber-500 bg-amber-500/10'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Alertas de Stock Crítico</span>
            <div className="p-1 rounded-md bg-amber-500/10 text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-1 text-base sm:text-lg font-black text-amber-500 font-mono">
            {lowStockProductsCount} artículos
          </div>
          <div className="mt-0.5 text-[10px] text-amber-600 dark:text-amber-400 font-bold underline underline-offset-2">
            {onlyLowStock ? 'Mostrando alertas (Quitar filtro)' : 'Filtrar por alertas mínimas'}
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {categories.map((c) => {
            const isSelected = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold shrink-0 transition ${
                  isSelected
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por código, marca..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 py-1 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2 px-2.5 sm:px-3">Artículo / Código</th>
                <th className="py-2 px-2 sm:px-3">Categoría</th>
                <th className="py-2 px-2 sm:px-3">Especificaciones</th>
                <th className="py-2 px-2 sm:px-3">{isAdmin ? 'Costo / Venta' : 'Precio Lista'}</th>
                <th className="py-2 px-2 sm:px-3">
                  {isMultiBranch ? `Stock ${activeBranch.name.split(' ')[0]}` : 'Stock Actual'}
                </th>
                {isMultiBranch && <th className="py-2 px-2 sm:px-3">Otras Sucursales</th>}
                <th className="py-2 px-2 sm:px-3">Vidriera Web</th>
                <th className="py-2 px-2 sm:px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredProducts.map((p) => {
                const currentStock = p.stockByBranch[activeBranch.id] || 0;
                const isLow = currentStock <= p.minStock;

                return (
                  <tr
                    key={p.id}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-900/50 transition ${
                      isLow ? 'bg-amber-500/5' : ''
                    }`}
                  >
                    {/* Item and Code */}
                    <td className="py-2 px-2.5 sm:px-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-8 w-8 rounded-md object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1">
                            <span>{p.brand} {p.model}</span>
                            {isLow && (
                              <span className="rounded bg-amber-500/20 text-amber-500 px-1 py-0.1 text-[8px] font-extrabold flex items-center gap-0.5">
                                <AlertTriangle className="h-2 w-2" /> MÍNIMO
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate max-w-[160px]">
                            {p.name} ({p.color})
                          </div>
                          <div className="font-mono text-[9px] text-indigo-500 dark:text-indigo-400 font-bold">
                            {p.code}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-2 px-2 sm:px-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          p.category === 'Lentes de Contacto'
                            ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                            : p.category === 'Cristales'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : p.category === 'Líquidos'
                            ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                            : p.category === 'Sol'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : p.category === 'Accesorios'
                            ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                            : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {p.category}
                      </span>
                    </td>

                    {/* Technical Specs by Category */}
                    <td className="py-2 px-2 sm:px-3 font-mono text-[10px]">
                      {p.measurements ? (
                        <div className="text-slate-700 dark:text-slate-300">
                          {p.measurements.caliber}-{p.measurements.bridge}-{p.measurements.temple}
                          <div className="text-[9px] text-slate-500">
                            Diag: {p.measurements.diagonal} • B: {p.measurements.verticalB}
                          </div>
                        </div>
                      ) : p.contactLensSpecs ? (
                        <div className="text-cyan-400">
                          {p.contactLensSpecs.power} • BC {p.contactLensSpecs.baseCurve} / Ø{p.contactLensSpecs.diameter}
                          <div className="text-[9px] text-slate-400 font-sans">
                            {p.contactLensSpecs.packSize}
                            {p.contactLensSpecs.expirationDate ? ` • Vto: ${p.contactLensSpecs.expirationDate}` : ''}
                          </div>
                        </div>
                      ) : p.crystalSpecs ? (
                        <div className="text-emerald-400 font-sans">
                          {p.crystalSpecs.lensType} • {p.crystalSpecs.materialIndex}
                          <div className="text-[9px] text-slate-400">
                            {p.crystalSpecs.treatment}
                            {p.crystalSpecs.diameterMm ? ` • ${p.crystalSpecs.diameterMm}` : ''}
                          </div>
                        </div>
                      ) : p.accessorySpecs?.presentation ? (
                        <div className="text-slate-300 font-sans">
                          {p.accessorySpecs.presentation}
                          {p.accessorySpecs.expirationDate && (
                            <div className="text-[9px] text-amber-400 font-mono">
                              Vto: {p.accessorySpecs.expirationDate}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* Price */}
                    <td className="py-2 px-2 sm:px-3 font-mono">
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100">
                        {formatCurrency(p.salePrice)}
                      </div>
                      {isAdmin && (
                        <div className="text-[9px] text-slate-500">
                          Costo: {formatCurrency(p.costPrice)}
                        </div>
                      )}
                    </td>

                    {/* Stock in Active Branch with Quick Adjust */}
                    <td className="py-2 px-2 sm:px-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${
                            isLow
                              ? 'bg-amber-500/20 text-amber-500'
                              : 'bg-emerald-500/10 text-emerald-400'
                          }`}
                        >
                          {currentStock} u.
                        </span>

                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={() => updateProductStock(p.id, activeBranch.id, -1)}
                            disabled={currentStock <= 0}
                            title="Restar 1 unidad"
                            className="h-5 w-5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 font-bold text-xs flex items-center justify-center"
                          >
                            -
                          </button>
                          <button
                            onClick={() => updateProductStock(p.id, activeBranch.id, 1)}
                            title="Sumar 1 unidad"
                            className="h-5 w-5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="text-[9px] text-slate-500 mt-0.5">
                        Alerta: {p.minStock} u.
                      </div>
                    </td>

                    {/* Other Branches Stock breakdown (only if multi-branch) */}
                    {isMultiBranch && (
                      <td className="py-2 px-2 sm:px-3 font-mono text-[9px]">
                        <div className="space-y-0.5">
                          {branches
                            .filter((b) => b.id !== activeBranch.id)
                            .map((b) => (
                              <div key={b.id} className="flex items-center gap-1 text-slate-500">
                                <span className="w-10 truncate">{b.name.split(' ')[0]}:</span>
                                <span className="font-bold text-slate-400">
                                  {p.stockByBranch[b.id] || 0} u.
                                </span>
                              </div>
                            ))}
                        </div>
                      </td>
                    )}

                    {/* Web Storefront Visibility Toggle (Quitar / Mostrar en Catálogo Web) */}
                    <td className="py-2 px-2 sm:px-3">
                      <button
                        type="button"
                        onClick={() => toggleProductWebVisibility(p.id)}
                        title={
                          p.isActiveWeb !== false
                            ? 'Clic para quitar/ocultar de la vidriera pública (mantiene stock interno)'
                            : 'Clic para publicar en la vidriera pública web'
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                          p.isActiveWeb !== false
                            ? 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
                            : 'bg-slate-100 dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                      >
                        {p.isActiveWeb !== false ? (
                          <>
                            <Eye className="h-3 w-3 text-rose-500" />
                            <span>Publicado</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3 text-slate-400" />
                            <span>Oculto</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-2 px-2 sm:px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {isMultiBranch && (
                          <button
                            onClick={() => setProductToTransfer(p)}
                            title="Transferir entre sucursales"
                            className="inline-flex items-center gap-1 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-bold text-indigo-400 hover:bg-indigo-500/20"
                          >
                            <ArrowRightLeft className="h-2.5 w-2.5" />
                            <span className="hidden xl:inline">Transferir</span>
                          </button>
                        )}
                        {isAdmin ? (
                          <button
                            onClick={() => setProductToDelete(p)}
                            title="Quitar / Dar de baja del catálogo"
                            className="rounded-md border border-rose-500/30 bg-rose-500/10 p-1 text-rose-500 hover:bg-rose-500/20 transition"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-500 italic">Solo lectura</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <NewProductModal
        isOpen={isNewProductModalOpen}
        onClose={() => setIsNewProductModalOpen(false)}
      />

      {productToTransfer && (
        <TransferStockModal
          isOpen={!!productToTransfer}
          onClose={() => setProductToTransfer(null)}
          product={productToTransfer}
        />
      )}

      {/* Delete / Remove from Catalog Confirmation Modal */}
      {productToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
          onClick={() => setProductToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 cursor-default space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    ¿Quitar producto del catálogo?
                  </h3>
                  <p className="text-xs text-slate-400">Dar de baja definitiva</p>
                </div>
              </div>
              <button
                onClick={() => setProductToDelete(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed">
              Estás a punto de dar de baja y quitar definitivamente del catálogo:{' '}
              <strong className="text-white block mt-1">
                {productToDelete.brand} {productToDelete.model} - {productToDelete.name} ({productToDelete.code})
              </strong>
            </div>

            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-[11px] text-amber-300">
              💡 <strong>Consejo:</strong> Si solo querés que no aparezca en la web pero mantenerlo en el sistema interno, podés usar el botón <strong>"Publicado / Oculto"</strong> en la tabla sin necesidad de borrarlo.
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(productToDelete.id);
                  setProductToDelete(null);
                }}
                className="rounded-lg bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-600/20"
              >
                Sí, Dar de Baja y Quitar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add Branch Modal */}
      <AddBranchModal
        isOpen={isAddBranchModalOpen}
        onClose={() => setIsAddBranchModalOpen(false)}
      />
    </div>
  );
};
