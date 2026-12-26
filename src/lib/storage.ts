import { getNextStatus, getOrderBalance, roundCurrency, toPublicOrderTracking } from '@/lib/order-utils';
import { createSeedOrders } from '@/lib/seed';
import type {
  CreateOrderInput,
  PaymentRecord,
  PublicOrderTracking,
  RepairOrder,
  UpdateOrderInput,
} from '@/types/order';

/**
 * Contrato asíncrono de persistencia.
 * En la Fase 2 bastará con implementar SupabaseOrderRepository respetando esta
 * misma interfaz y cambiar la exportación `orderRepository` sin reescribir la UI.
 */
export interface OrderRepository {
  getAll(): Promise<RepairOrder[]>;
  getByCode(code: string): Promise<RepairOrder | null>;
  getPublicTrackingByCode(code: string): Promise<PublicOrderTracking | null>;
  create(input: CreateOrderInput): Promise<RepairOrder>;
  update(id: string, input: UpdateOrderInput): Promise<RepairOrder>;
  advanceStatus(id: string): Promise<RepairOrder>;
  recordPayment(id: string, amount: number, note?: string): Promise<RepairOrder>;
  remove(id: string): Promise<void>;
  resetDemoData(): Promise<RepairOrder[]>;
}

const STORAGE_KEY = 'tecnifix_orders_v1';

const SEED_PHONE_MIGRATION: Record<string, string> = {
  'seed-1001': '+593 99 000 0001',
  'seed-1002': '+593 99 000 0002',
  'seed-1003': '+593 99 000 0003',
  'seed-1004': '+593 99 000 0004',
  'seed-1005': '+593 99 000 0005',
  'seed-1006': '+593 99 000 0006',
  'seed-1007': '+593 99 000 0007',
  'seed-1008': '+593 99 000 0008',
};

function migrateLegacySeedPhones(orders: RepairOrder[]): {
  orders: RepairOrder[];
  changed: boolean;
} {
  let changed = false;
  const migrated = orders.map((order) => {
    const targetPhone = SEED_PHONE_MIGRATION[order.id];
    if (targetPhone && order.customerPhone.startsWith('+1 555 ')) {
      changed = true;
      return { ...order, customerPhone: targetPhone };
    }
    return order;
  });
  return { orders: migrated, changed };
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getNextOrderCode(orders: RepairOrder[]): string {
  let maxNumber = 1000;
  for (const order of orders) {
    const match = order.code.match(/(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }
  return `ORD-${maxNumber + 1}`;
}

function sortByNewest(orders: RepairOrder[]): RepairOrder[] {
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function reconcilePayments(
  currentPayments: PaymentRecord[],
  targetDeposit: number,
  nowIso: string,
): PaymentRecord[] {
  const safeTarget = Math.max(0, roundCurrency(targetDeposit));
  const currentTotal = roundCurrency(
    currentPayments.reduce((sum, p) => sum + p.amount, 0),
  );
  const diff = roundCurrency(safeTarget - currentTotal);

  if (Math.abs(diff) < 0.005) {
    return currentPayments;
  }

  if (diff > 0) {
    return [
      ...currentPayments,
      {
        id: generateId('pay'),
        amount: diff,
        date: nowIso,
        note: 'Ajuste de abono',
      },
    ];
  }

  // Si se redujo el monto manualmente, ajustamos desde el último pago registrado
  // para mantener consistencia entre `deposit` y la suma de `payments`.
  const remainingToSubtract = Math.abs(diff);
  let left = remainingToSubtract;
  const next: PaymentRecord[] = [];

  for (let i = currentPayments.length - 1; i >= 0; i -= 1) {
    const record = currentPayments[i];
    if (left <= 0) {
      next.unshift(record);
      continue;
    }
    if (record.amount <= left) {
      left = roundCurrency(left - record.amount);
    } else {
      next.unshift({
        ...record,
        amount: roundCurrency(record.amount - left),
      });
      left = 0;
    }
  }

  return next;
}

class LocalStorageOrderRepository implements OrderRepository {
  private readRaw(): RepairOrder[] {
    if (typeof window === 'undefined') {
      return createSeedOrders();
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSeedOrders();
        this.writeRaw(seeded);
        return seeded;
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        const seeded = createSeedOrders();
        this.writeRaw(seeded);
        return seeded;
      }

      const { orders: migrated, changed } = migrateLegacySeedPhones(
        parsed as RepairOrder[],
      );
      if (changed) {
        this.writeRaw(migrated);
      }
      return migrated;
    } catch {
      const seeded = createSeedOrders();
      this.writeRaw(seeded);
      return seeded;
    }
  }

  private writeRaw(orders: RepairOrder[]): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }

  async getAll(): Promise<RepairOrder[]> {
    return sortByNewest(this.readRaw());
  }

  async getByCode(code: string): Promise<RepairOrder | null> {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return null;
    const found = this.readRaw().find((order) => order.code.toUpperCase() === normalized);
    return found ?? null;
  }

  async getPublicTrackingByCode(code: string): Promise<PublicOrderTracking | null> {
    const order = await this.getByCode(code);
    if (!order) return null;
    return toPublicOrderTracking(order);
  }

  async create(input: CreateOrderInput): Promise<RepairOrder> {
    const orders = this.readRaw();
    const nowIso = new Date().toISOString();
    const estimatedCost = Math.max(0, roundCurrency(input.estimatedCost));
    const deposit = Math.max(0, roundCurrency(input.deposit));

    const payments: PaymentRecord[] =
      deposit > 0
        ? [
            {
              id: generateId('pay'),
              amount: deposit,
              date: nowIso,
              note: 'Abono inicial',
            },
          ]
        : [];

    const newOrder: RepairOrder = {
      id: generateId('ord'),
      code: getNextOrderCode(orders),
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      deviceType: input.deviceType,
      brandModel: input.brandModel.trim(),
      reportedIssue: input.reportedIssue.trim(),
      internalNotes: input.internalNotes.trim(),
      estimatedCost,
      deposit,
      payments,
      status: input.status,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const updated = [newOrder, ...orders];
    this.writeRaw(updated);
    return newOrder;
  }

  async update(id: string, input: UpdateOrderInput): Promise<RepairOrder> {
    const orders = this.readRaw();
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) {
      throw new Error('No se encontró la orden solicitada.');
    }

    const current = orders[index];
    const nowIso = new Date().toISOString();
    const nextEstimatedCost =
      input.estimatedCost !== undefined
        ? Math.max(0, roundCurrency(input.estimatedCost))
        : current.estimatedCost;
    const nextDeposit =
      input.deposit !== undefined
        ? Math.max(0, roundCurrency(input.deposit))
        : current.deposit;
    const nextPayments =
      input.deposit !== undefined
        ? reconcilePayments(current.payments, nextDeposit, nowIso)
        : current.payments;

    const updatedOrder: RepairOrder = {
      ...current,
      customerName: input.customerName !== undefined ? input.customerName.trim() : current.customerName,
      customerPhone: input.customerPhone !== undefined ? input.customerPhone.trim() : current.customerPhone,
      deviceType: input.deviceType ?? current.deviceType,
      brandModel: input.brandModel !== undefined ? input.brandModel.trim() : current.brandModel,
      reportedIssue: input.reportedIssue !== undefined ? input.reportedIssue.trim() : current.reportedIssue,
      internalNotes: input.internalNotes !== undefined ? input.internalNotes.trim() : current.internalNotes,
      estimatedCost: nextEstimatedCost,
      deposit: nextDeposit,
      payments: nextPayments,
      status: input.status ?? current.status,
      updatedAt: nowIso,
    };

    const nextOrders = [...orders];
    nextOrders[index] = updatedOrder;
    this.writeRaw(nextOrders);
    return updatedOrder;
  }

  async advanceStatus(id: string): Promise<RepairOrder> {
    const orders = this.readRaw();
    const current = orders.find((order) => order.id === id);
    if (!current) {
      throw new Error('No se encontró la orden solicitada.');
    }

    const nextStatus = getNextStatus(current.status);
    if (!nextStatus) {
      return current;
    }

    return this.update(id, { status: nextStatus });
  }

  async recordPayment(id: string, amount: number, note?: string): Promise<RepairOrder> {
    const orders = this.readRaw();
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) {
      throw new Error('No se encontró la orden solicitada.');
    }

    const safeAmount = roundCurrency(amount);
    if (safeAmount <= 0) {
      throw new Error('El monto del pago debe ser mayor a cero.');
    }

    const current = orders[index];
    const previousBalance = getOrderBalance(current);
    const nowIso = new Date().toISOString();
    const paymentNote =
      note?.trim() ||
      (safeAmount >= previousBalance && previousBalance > 0
        ? 'Pago de saldo pendiente'
        : 'Abono adicional');

    const newPayment: PaymentRecord = {
      id: generateId('pay'),
      amount: safeAmount,
      date: nowIso,
      note: paymentNote,
    };

    const updatedOrder: RepairOrder = {
      ...current,
      deposit: roundCurrency(current.deposit + safeAmount),
      payments: [...current.payments, newPayment],
      updatedAt: nowIso,
    };

    const nextOrders = [...orders];
    nextOrders[index] = updatedOrder;
    this.writeRaw(nextOrders);
    return updatedOrder;
  }

  async remove(id: string): Promise<void> {
    const orders = this.readRaw();
    const filtered = orders.filter((order) => order.id !== id);
    this.writeRaw(filtered);
  }

  async resetDemoData(): Promise<RepairOrder[]> {
    const seeded = createSeedOrders();
    this.writeRaw(seeded);
    return sortByNewest(seeded);
  }
}

export const orderRepository: OrderRepository = new LocalStorageOrderRepository();
