export const DEVICE_TYPES = ['Celular', 'Laptop', 'Consola', 'Otro'] as const;
export type DeviceType = (typeof DEVICE_TYPES)[number];

export const ORDER_STATUSES = [
  'Recibido',
  'En diagnóstico',
  'Esperando repuesto',
  'Listo',
  'Entregado',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface PaymentRecord {
  id: string;
  amount: number;
  date: string; // ISO 8601
  note: string;
}

export interface RepairOrder {
  id: string;
  code: string; // Ej. ORD-1001
  customerName: string;
  customerPhone: string;
  deviceType: DeviceType;
  brandModel: string;
  reportedIssue: string;
  internalNotes: string;
  estimatedCost: number;
  deposit: number;
  payments: PaymentRecord[];
  status: OrderStatus;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  deviceType: DeviceType;
  brandModel: string;
  reportedIssue: string;
  internalNotes: string;
  estimatedCost: number;
  deposit: number;
  status: OrderStatus;
}

export type UpdateOrderInput = Partial<CreateOrderInput>;

/**
 * Proyección segura para la consulta pública de clientes (/seguimiento/[codigo]).
 * Nunca incluye notas internas ni teléfono del cliente.
 */
export interface PublicOrderTracking {
  code: string;
  customerLabel: string;
  deviceType: DeviceType;
  brandModel: string;
  reportedIssue: string;
  status: OrderStatus;
  estimatedCost: number;
  deposit: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardMetrics {
  inWorkshop: number;
  readyForPickup: number;
  todayRevenue: number;
  totalPendingBalance: number;
}
