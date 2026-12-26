'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Banknote,
  MessageCircle,
  Pencil,
  Printer,
  SearchX,
} from 'lucide-react';
import { DeviceIcon, StatusBadge } from '@/components/StatusBadge';
import {
  formatCurrency,
  formatShortDate,
  getNextStatus,
  getOrderBalance,
} from '@/lib/order-utils';
import type { RepairOrder } from '@/types/order';

interface OrderListProps {
  orders: RepairOrder[];
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onAdvanceStatus: (order: RepairOrder) => void;
  onOpenPayment: (order: RepairOrder) => void;
  onOpenWhatsApp: (order: RepairOrder) => void;
  onEdit: (order: RepairOrder) => void;
}

export function OrderList({
  orders,
  hasActiveFilters,
  onClearFilters,
  onAdvanceStatus,
  onOpenPayment,
  onOpenWhatsApp,
  onEdit,
}: OrderListProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <SearchX className="h-6 w-6" />
        </span>
        <h3 className="mt-3 text-base font-semibold text-slate-900">
          {hasActiveFilters
            ? 'No encontramos órdenes con ese filtro'
            : 'Aún no hay órdenes registradas'}
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
          {hasActiveFilters
            ? 'Prueba con otro término de búsqueda o limpia los filtros activos.'
            : 'Crea la primera orden de trabajo para comenzar a gestionar el taller.'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Vista móvil: tarjetas limpias */}
      <div className="space-y-3 md:hidden">
        {orders.map((order) => {
          const balance = getOrderBalance(order);
          const nextStatus = getNextStatus(order.status);

          return (
            <article
              key={order.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-800">
                    {order.code}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatShortDate(order.createdAt)}
                  </span>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="mt-3">
                <p className="text-sm font-semibold text-slate-900">
                  {order.customerName}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <DeviceIcon type={order.deviceType} className="h-3.5 w-3.5 text-slate-400" />
                  <span>{order.brandModel}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">{order.deviceType}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {order.reportedIssue}
                </p>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 px-3 py-2 text-center">
                <div>
                  <p className="text-[10px] font-medium text-slate-500">Total</p>
                  <p className="text-xs font-bold text-slate-900 tabular-nums">
                    {formatCurrency(order.estimatedCost)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-slate-500">Abono</p>
                  <p className="text-xs font-semibold text-slate-700 tabular-nums">
                    {formatCurrency(order.deposit)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-slate-500">Saldo</p>
                  <p
                    className={`text-xs font-bold tabular-nums ${
                      balance > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {balance > 0 ? formatCurrency(balance) : 'Pagado'}
                  </p>
                </div>
              </div>

              {/* Acciones táctiles */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {nextStatus && (
                  <button
                    type="button"
                    onClick={() => onAdvanceStatus(order)}
                    className="bg-brand-soft text-brand border-brand-border inline-flex flex-1 items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    <span>A &ldquo;{nextStatus}&rdquo;</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {balance > 0 && (
                  <button
                    type="button"
                    onClick={() => onOpenPayment(order)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                  >
                    <Banknote className="h-3.5 w-3.5" />
                    Cobrar
                  </button>
                )}
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onOpenWhatsApp(order)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366]/12 px-2.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-[#25D366]/20"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </button>
                <Link
                  href={`/orden/${encodeURIComponent(order.code)}/recibo`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Recibo
                </Link>
                <button
                  type="button"
                  onClick={() => onEdit(order)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Vista escritorio: tabla ordenada */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <th className="px-4 py-3">Orden</th>
                <th className="px-4 py-3">Cliente y equipo</th>
                <th className="px-4 py-3">Falla reportada</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Montos (USD)</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const balance = getOrderBalance(order);
                const nextStatus = getNextStatus(order.status);

                return (
                  <tr
                    key={order.id}
                    className="group transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-800">
                        {order.code}
                      </span>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatShortDate(order.createdAt)}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <p className="font-semibold text-slate-900">
                        {order.customerName}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                        <DeviceIcon
                          type={order.deviceType}
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        />
                        <span className="font-medium">{order.brandModel}</span>
                      </div>
                    </td>

                    <td className="max-w-xs px-4 py-3.5 align-top">
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {order.reportedIssue}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <StatusBadge status={order.status} />
                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => onAdvanceStatus(order)}
                          className="text-brand mt-1.5 flex items-center gap-1 text-[11px] font-semibold hover:underline"
                          title={`Avanzar a ${nextStatus}`}
                        >
                          Avanzar a {nextStatus}
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap tabular-nums">
                      <p className="text-sm font-bold text-slate-900">
                        {formatCurrency(order.estimatedCost)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Abono: {formatCurrency(order.deposit)}
                      </p>
                      <p
                        className={`text-[11px] font-semibold ${
                          balance > 0 ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {balance > 0
                          ? `Saldo: ${formatCurrency(balance)}`
                          : 'Pagado'}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {balance > 0 && (
                          <button
                            type="button"
                            onClick={() => onOpenPayment(order)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                            title="Registrar pago de saldo"
                          >
                            <Banknote className="h-3.5 w-3.5" />
                            Cobrar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenWhatsApp(order)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#25D366]/14 px-2.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-[#25D366]/24"
                          title="Avisar por WhatsApp"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span className="hidden xl:inline">WhatsApp</span>
                        </button>
                        <Link
                          href={`/orden/${encodeURIComponent(order.code)}/recibo`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          title="Ver comprobante imprimible"
                          aria-label={`Ver recibo de ${order.code}`}
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(order)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          title="Editar orden"
                          aria-label={`Editar orden ${order.code}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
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
    </>
  );
}
