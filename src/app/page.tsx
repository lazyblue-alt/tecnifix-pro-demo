'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useBusinessBrand } from '@/components/BusinessBrandProvider';
import { MetricsCards } from '@/components/MetricsCards';
import { OrderFormModal } from '@/components/OrderFormModal';
import { OrderList } from '@/components/OrderList';
import { PaymentModal } from '@/components/PaymentModal';
import { Toast } from '@/components/Toast';
import {
  buildCustomerWhatsAppUrl,
  calculateDashboardMetrics,
  formatCurrency,
} from '@/lib/order-utils';
import { orderRepository } from '@/lib/storage';
import {
  ORDER_STATUSES,
  type CreateOrderInput,
  type OrderStatus,
  type RepairOrder,
} from '@/types/order';

type StatusFilter = 'Todos' | OrderStatus;

export default function DashboardPage() {
  const { businessName } = useBusinessBrand();
  const [orders, setOrders] = useState<RepairOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todos');

  const [formOpen, setFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<RepairOrder | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<RepairOrder | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    const data = await orderRepository.getAll();
    setOrders(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const metrics = useMemo(() => calculateDashboardMetrics(orders), [orders]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      Todos: orders.length,
      Recibido: 0,
      'En diagnóstico': 0,
      'Esperando repuesto': 0,
      Listo: 0,
      Entregado: 0,
    };
    for (const order of orders) {
      counts[order.status] += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'Todos' && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.code.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.brandModel.toLowerCase().includes(q) ||
        order.deviceType.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'Todos';

  const handleOpenNew = () => {
    setEditingOrder(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (order: RepairOrder) => {
    setEditingOrder(order);
    setFormOpen(true);
  };

  const handleSubmitOrder = async (
    input: CreateOrderInput,
    editingOrderId?: string,
  ) => {
    if (editingOrderId) {
      const updated = await orderRepository.update(editingOrderId, input);
      await loadOrders();
      setToastMessage(`Orden ${updated.code} actualizada.`);
    } else {
      const created = await orderRepository.create(input);
      await loadOrders();
      setToastMessage(`Orden ${created.code} creada correctamente.`);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    await orderRepository.remove(orderId);
    await loadOrders();
    setToastMessage('Orden eliminada del registro.');
  };

  const handleAdvanceStatus = async (order: RepairOrder) => {
    const updated = await orderRepository.advanceStatus(order.id);
    await loadOrders();
    setToastMessage(`${updated.code} pasó a "${updated.status}".`);
  };

  const handleRecordPayment = async (
    orderId: string,
    amount: number,
    note?: string,
  ) => {
    const updated = await orderRepository.recordPayment(orderId, amount, note);
    await loadOrders();
    setToastMessage(
      `Pago de ${formatCurrency(amount)} registrado en ${updated.code}.`,
    );
  };

  const handleOpenWhatsApp = (order: RepairOrder) => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const url = buildCustomerWhatsAppUrl(order, origin, businessName);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AppShell onNewOrder={handleOpenNew}>
      <div className="space-y-5 sm:space-y-6">
        {/* Encabezado de página */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Panel de reparaciones
            </h1>
            <p className="text-sm text-slate-500">
              Controla ingresos, estados de equipos, cobros y avisos por WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenNew}
            className="bg-brand hover:bg-brand-hover hidden items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors sm:inline-flex md:hidden"
          >
            <Plus className="h-4 w-4" />
            Nueva orden
          </button>
        </div>

        {/* 4 tarjetas métricas */}
        <MetricsCards metrics={metrics} />

        {/* Buscador y filtros */}
        <section className="space-y-3" aria-label="Búsqueda y filtros de órdenes">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por código (ORD-1001), cliente o modelo..."
              className="focus:border-brand focus:ring-brand-soft w-full rounded-2xl border border-slate-200 bg-white py-3 pr-10 pl-10 text-sm text-slate-900 shadow-xs outline-none placeholder:text-slate-400 focus:ring-4"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {(['Todos', ...ORDER_STATUSES] as StatusFilter[]).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-brand bg-brand text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>{status}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {statusCounts[status]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Lista de órdenes */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <OrderList
            orders={filteredOrders}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('Todos');
            }}
            onAdvanceStatus={handleAdvanceStatus}
            onOpenPayment={(order) => setPaymentOrder(order)}
            onOpenWhatsApp={handleOpenWhatsApp}
            onEdit={handleOpenEdit}
          />
        )}
      </div>

      {/* Modales */}
      <OrderFormModal
        open={formOpen}
        order={editingOrder}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitOrder}
        onDelete={handleDeleteOrder}
      />

      <PaymentModal
        order={paymentOrder}
        onClose={() => setPaymentOrder(null)}
        onConfirm={handleRecordPayment}
      />

      <Toast
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />
    </AppShell>
  );
}
