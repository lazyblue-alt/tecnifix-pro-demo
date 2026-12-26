'use client';

import { CheckCircle2, Clock, DollarSign, Wrench } from 'lucide-react';
import { formatCurrency } from '@/lib/order-utils';
import type { DashboardMetrics } from '@/types/order';

interface MetricsCardsProps {
  metrics: DashboardMetrics;
}

export function MetricsCards({ metrics }: MetricsCardsProps) {
  const cards = [
    {
      label: 'Equipos en taller',
      value: String(metrics.inWorkshop),
      hint: 'Activos sin entregar',
      icon: Wrench,
      iconBg: 'bg-slate-100 text-slate-700',
      valueClass: 'text-slate-900',
    },
    {
      label: 'Listos para entrega',
      value: String(metrics.readyForPickup),
      hint: 'Esperando retiro',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      valueClass: 'text-emerald-700',
    },
    {
      label: 'Ingresos de hoy',
      value: formatCurrency(metrics.todayRevenue),
      hint: 'Abonos + saldos hoy',
      icon: DollarSign,
      iconBg: 'bg-brand-soft text-brand',
      valueClass: 'text-slate-900',
    },
    {
      label: 'Saldo pendiente',
      value: formatCurrency(metrics.totalPendingBalance),
      hint: 'Total por cobrar (USD)',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
      valueClass: 'text-amber-700',
    },
  ];

  return (
    <section
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      aria-label="Resumen operativo del taller"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                {card.label}
              </p>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p
              className={`mt-2.5 text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${card.valueClass}`}
            >
              {card.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
              {card.hint}
            </p>
          </div>
        );
      })}
    </section>
  );
}
