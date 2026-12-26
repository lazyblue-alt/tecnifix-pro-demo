'use client';

import {
  CheckCircle2,
  ClipboardList,
  Gamepad2,
  Laptop,
  Package,
  SearchCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import type { DeviceType, OrderStatus } from '@/types/order';

const STATUS_STYLES: Record<
  OrderStatus,
  { badge: string; dot: string; label: string }
> = {
  Recibido: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
    label: 'Recibido',
  },
  'En diagnóstico': {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
    label: 'En diagnóstico',
  },
  'Esperando repuesto': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Esperando repuesto',
  },
  Listo: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Listo',
  },
  Entregado: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
    label: 'Entregado',
  },
};

export function StatusBadge({
  status,
  className = '',
}: {
  status: OrderStatus;
  className?: string;
}) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

export function StatusStepIcon({
  status,
  className = 'h-4 w-4',
}: {
  status: OrderStatus;
  className?: string;
}) {
  switch (status) {
    case 'Recibido':
      return <ClipboardList className={className} />;
    case 'En diagnóstico':
      return <SearchCheck className={className} />;
    case 'Esperando repuesto':
      return <Package className={className} />;
    case 'Listo':
      return <CheckCircle2 className={className} />;
    case 'Entregado':
      return <Wrench className={className} />;
  }
}

export function DeviceIcon({
  type,
  className = 'h-4 w-4',
}: {
  type: DeviceType;
  className?: string;
}) {
  switch (type) {
    case 'Celular':
      return <Smartphone className={className} />;
    case 'Laptop':
      return <Laptop className={className} />;
    case 'Consola':
      return <Gamepad2 className={className} />;
    default:
      return <Wrench className={className} />;
  }
}
