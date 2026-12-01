import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  Kanban,
  List,
  Printer,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Glasses,
  Calendar,
  ChevronRight,
  Receipt,
  User,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OrderStatus, WorkOrder, Patient, Prescription } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { NewOrderModal } from './NewOrderModal';
import { OrderPrintModal } from './OrderPrintModal';

const STATUS_COLUMNS: {
  id: OrderStatus;
  title: string;
  icon: string;
  color: string;
  borderColor: string;
  badgeBg: string;
}[] = [
  {
    id: 'En laboratorio',
    title: 'En Laboratorio',
    icon: '🧪',
    color: 'text-indigo-400',
    borderColor: 'border-indigo-500/30',
    badgeBg: 'bg-indigo-500/20 text-indigo-300',
  },
  {
    id: 'En montaje',
    title: 'En Montaje / Calibrado',
    icon: '⚙️',
    color: 'text-amber-400',
    borderColor: 'border-amber-500/30',
    badgeBg: 'bg-amber-500/20 text-amber-300',
  },
  {
    id: 'Listo para entregar',
    title: 'Listo para Entregar',
    icon: '✨',
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/30',
    badgeBg: 'bg-emerald-500/20 text-emerald-300',
  },
  {
    id: 'Entregado',
    title: 'Entregado al Paciente',
    icon: '📦',
    color: 'text-slate-400',
    borderColor: 'border-slate-700',
    badgeBg: 'bg-slate-800 text-slate-400',
  },
];

interface OrdersModuleProps {
  initialPatient?: Patient;
  initialRx?: Prescription;
}

export const OrdersModule: React.FC<OrdersModuleProps> = ({
  initialPatient,
  initialRx,
}) => {
  const { orders, updateOrderStatus, setActiveModule, storeSettings } = useApp();

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Modals
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState<WorkOrder | null>(null);

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      o.id.toLowerCase().includes(q) ||
      o.patientName.toLowerCase().includes(q) ||
      o.frameBrand.toLowerCase().includes(q) ||
      o.frameModel.toLowerCase().includes(q) ||
      o.patientDni.includes(q);

    const matchStatus = filterStatus === 'ALL' || o.status === filterStatus;
    return matchQuery && matchStatus;
  });

  const handleWhatsAppAlert = (order: WorkOrder) => {
    const text = encodeURIComponent(
      `¡Hola ${order.patientName.split(' ')[0]}! 👋 Te avisamos desde Óptica ${storeSettings.name} que tus anteojos (Orden ${order.id}) ya están listos para retirar en el local 👓✨.\n\nSaldo a abonar al retirar: ${formatCurrency(order.balanceAmount)}.\n\n¡Te esperamos!`
    );
    window.open(`https://wa.me/${order.patientPhone.replace(/[^0-9]/g, '')}?text=${text}`, '_blank');
  };

  const getNextStatus = (current: OrderStatus): OrderStatus | null => {
    if (current === 'En laboratorio') return 'En montaje';
    if (current === 'En montaje') return 'Listo para entregar';
    if (current === 'Listo para entregar') return 'Entregado';
    return null;
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-900/30">
      {/* Module Top Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Taller y Órdenes de Trabajo (OT)
              </h1>
              <span className="rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.2 text-[10px] font-bold border border-amber-500/30">
                {orders.length} órdenes totales
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Control de laboratorio óptico, calibrado, tickets térmicos y avisos por WhatsApp
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Switcher: Kanban vs Table */}
            <div className="flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-0.5">
              <button
                onClick={() => setViewMode('kanban')}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold transition ${
                  viewMode === 'kanban'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-200'
                }`}
              >
                <Kanban className="h-3.5 w-3.5" />
                <span>Tablero</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold transition ${
                  viewMode === 'list'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-500 hover:text-slate-200'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Lista</span>
              </button>
            </div>

            {/* Nueva Orden Button */}
            <button
              onClick={() => setIsNewOrderModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-md shadow-amber-500/20 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nueva Orden de Taller</span>
            </button>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="mt-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por OT, paciente, DNI, armazón o cristal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 py-1 text-xs text-slate-900 placeholder-slate-400 focus:border-amber-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="text-[10px] font-medium text-slate-400 shrink-0">Filtrar:</span>
            {['ALL', 'En laboratorio', 'En montaje', 'Listo para entregar', 'Entregado'].map(
              (st) => {
                const isSelected = filterStatus === st;
                return (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold shrink-0 transition ${
                      isSelected
                        ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {st === 'ALL' ? 'Todos los Estados' : st}
                  </button>
                );
              }
            )}
          </div>
        </div>
      </div>

      {/* Main Content: Kanban or List */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {viewMode === 'kanban' ? (
          /* Kanban Board Columns */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {STATUS_COLUMNS.map((col) => {
              const colOrders = filteredOrders.filter((o) => o.status === col.id);

              return (
                <div
                  key={col.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 flex flex-col max-h-[calc(100vh-230px)]"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
                    <div className="flex items-center gap-2">
                      <span>{col.icon}</span>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-slate-200">
                        {col.title}
                      </h3>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${col.badgeBg}`}>
                      {colOrders.length}
                    </span>
                  </div>

                  {/* Column Cards Container */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    {colOrders.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl">
                        Sin órdenes en este estado
                      </div>
                    ) : (
                      colOrders.map((order) => {
                        const nextSt = getNextStatus(order.status);

                        return (
                          <div
                            key={order.id}
                            className="group rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900 p-3.5 shadow-sm transition hover:border-amber-500/50 hover:shadow-md"
                          >
                            {/* Card Top: OT Number & Date */}
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs font-black text-amber-500 dark:text-amber-400">
                                {order.id}
                              </span>
                              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                <Calendar className="h-3 w-3" />
                                {formatDate(order.estimatedDeliveryDate)}
                              </span>
                            </div>

                            {/* Patient Info */}
                            <div className="mt-2">
                              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                {order.patientName}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                                <span>DNI: {order.patientDni}</span>
                                <span>•</span>
                                <span>{order.branchName.split(' ')[0]}</span>
                              </div>
                            </div>

                            {/* Frame & Lenses */}
                            <div className="mt-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 p-2 text-[11px] space-y-0.5 border border-slate-100 dark:border-slate-800/60">
                              <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                <Glasses className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                                <span className="truncate">
                                  {order.frameBrand} {order.frameModel}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {order.lensCategory} ({order.lensMaterial})
                              </div>
                              <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400">
                                Medidas: {order.frameMeasurements.caliber}-
                                {order.frameMeasurements.bridge}-{order.frameMeasurements.diagonal}mm
                              </div>
                            </div>

                            {/* Financial Summary */}
                            <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800/60">
                              <div className="text-[11px]">
                                <span className="text-slate-500">Saldo: </span>
                                <span
                                  className={`font-black ${
                                    order.balanceAmount > 0
                                      ? 'text-red-500 dark:text-red-400'
                                      : 'text-emerald-500'
                                  }`}
                                >
                                  {formatCurrency(order.balanceAmount)}
                                </span>
                              </div>

                              {/* WhatsApp Quick Alert Button (Especially useful when Listo) */}
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleWhatsAppAlert(order)}
                                  title="Avisar por WhatsApp que está listo"
                                  className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  onClick={() => setSelectedOrderForPrint(order)}
                                  title="Ver e imprimir ticket / orden técnica"
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-200 transition"
                                >
                                  <Printer className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Advance Status Button */}
                            {nextSt && (
                              <button
                                onClick={() => updateOrderStatus(order.id, nextSt)}
                                className="mt-2.5 w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-amber-500 hover:text-slate-950 hover:border-amber-500 transition"
                              >
                                <span>Avanzar a {nextSt}</span>
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">N° Orden</th>
                    <th className="py-3 px-4">Paciente</th>
                    <th className="py-3 px-4">Armazón y Medidas</th>
                    <th className="py-3 px-4">Cristal / Tratamientos</th>
                    <th className="py-3 px-4">Entrega</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4">Saldo</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredOrders.map((order) => {
                    const col = STATUS_COLUMNS.find((c) => c.id === order.status);

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-amber-500 dark:text-amber-400">
                          {order.id}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {order.patientName}
                          </div>
                          <div className="text-[11px] text-slate-500">DNI: {order.patientDni}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {order.frameBrand} {order.frameModel}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {order.frameMeasurements.caliber}-{order.frameMeasurements.bridge}-
                            {order.frameMeasurements.diagonal}mm
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-800 dark:text-slate-200">
                            {order.lensCategory}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate max-w-xs">
                            {order.lensTreatments.join(', ')}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-mono">
                          {formatDate(order.estimatedDeliveryDate)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              col?.badgeBg || 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold">
                          <span
                            className={
                              order.balanceAmount > 0
                                ? 'text-red-500 dark:text-red-400'
                                : 'text-emerald-500'
                            }
                          >
                            {formatCurrency(order.balanceAmount)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleWhatsAppAlert(order)}
                              title="Avisar por WhatsApp"
                              className="rounded-lg p-1.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setSelectedOrderForPrint(order)}
                              title="Imprimir Ticket Térmico / Ficha"
                              className="rounded-lg p-1.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-200"
                            >
                              <Printer className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <NewOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        initialPatient={initialPatient}
        initialRx={initialRx}
      />

      {selectedOrderForPrint && (
        <OrderPrintModal
          isOpen={!!selectedOrderForPrint}
          onClose={() => setSelectedOrderForPrint(null)}
          order={selectedOrderForPrint}
        />
      )}
    </div>
  );
};
