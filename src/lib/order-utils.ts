import { BUSINESS_CONFIG } from '@/config/business';
import {
  buildCustomDemoUrl,
  getEffectiveBusinessName,
  sanitizeBusinessName,
} from '@/lib/business-override';
import { getDemoTestWhatsApp, isDemoDummyPhone } from '@/lib/demo-settings';
import {
  ORDER_STATUSES,
  type DashboardMetrics,
  type OrderStatus,
  type PublicOrderTracking,
  type RepairOrder,
} from '@/types/order';

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getOrderBalance(order: Pick<RepairOrder, 'estimatedCost' | 'deposit'>): number {
  return Math.max(0, roundCurrency(order.estimatedCost - order.deposit));
}

export function formatCurrency(amount: number): string {
  const safe = roundCurrency(amount);
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return `${BUSINESS_CONFIG.currency}${formatted}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function isSameLocalDay(isoDate: string, referenceDate: Date = new Date()): boolean {
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return false;
  return (
    target.getFullYear() === referenceDate.getFullYear() &&
    target.getMonth() === referenceDate.getMonth() &&
    target.getDate() === referenceDate.getDate()
  );
}

export function getStatusIndex(status: OrderStatus): number {
  return ORDER_STATUSES.indexOf(status);
}

export function getNextStatus(status: OrderStatus): OrderStatus | null {
  const idx = getStatusIndex(status);
  if (idx === -1 || idx >= ORDER_STATUSES.length - 1) return null;
  return ORDER_STATUSES[idx + 1];
}

export function calculateDashboardMetrics(orders: RepairOrder[]): DashboardMetrics {
  const now = new Date();
  let inWorkshop = 0;
  let readyForPickup = 0;
  let todayRevenue = 0;
  let totalPendingBalance = 0;

  for (const order of orders) {
    if (order.status !== 'Entregado') {
      inWorkshop += 1;
    }
    if (order.status === 'Listo') {
      readyForPickup += 1;
    }
    totalPendingBalance += getOrderBalance(order);

    for (const payment of order.payments) {
      if (isSameLocalDay(payment.date, now)) {
        todayRevenue += payment.amount;
      }
    }
  }

  return {
    inWorkshop,
    readyForPickup,
    todayRevenue: roundCurrency(todayRevenue),
    totalPendingBalance: roundCurrency(totalPendingBalance),
  };
}

export function normalizeWhatsAppPhone(rawPhone: string): string {
  const trimmed = rawPhone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (hasPlus || digits.length > 10) return digits;
  const code = BUSINESS_CONFIG.defaultCountryCode.replace(/\D/g, '');
  if (code === '593' && digits.length === 10 && digits.startsWith('0')) {
    return `${code}${digits.slice(1)}`;
  }
  if (code && !digits.startsWith(code)) {
    return `${code}${digits}`;
  }
  return digits;
}

function resolveDemoSafeWhatsAppRecipient(rawPhone: string): string {
  if (isDemoDummyPhone(rawPhone)) {
    const testPhone = getDemoTestWhatsApp();
    if (testPhone && !isDemoDummyPhone(testPhone)) {
      return normalizeWhatsAppPhone(testPhone);
    }
    return '';
  }
  return normalizeWhatsAppPhone(rawPhone);
}

export function maskCustomerName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Cliente';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

export function toPublicOrderTracking(order: RepairOrder): PublicOrderTracking {
  return {
    code: order.code,
    customerLabel: maskCustomerName(order.customerName),
    deviceType: order.deviceType,
    brandModel: order.brandModel,
    reportedIssue: order.reportedIssue,
    status: order.status,
    estimatedCost: order.estimatedCost,
    deposit: order.deposit,
    balance: getOrderBalance(order),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export function getStatusDescription(status: OrderStatus): string {
  switch (status) {
    case 'Recibido':
      return 'Tu equipo ingresó al taller y está en cola para revisión técnica.';
    case 'En diagnóstico':
      return 'Nuestro técnico está evaluando la falla para confirmar el proceso de reparación.';
    case 'Esperando repuesto':
      return 'Diagnóstico listo. Estamos esperando la llegada del repuesto necesario.';
    case 'Listo':
      return 'Tu equipo superó las pruebas y ya está listo para retirar en el local.';
    case 'Entregado':
      return 'Equipo entregado correctamente. Gracias por confiar en nosotros.';
  }
}

export function buildCustomerWhatsAppUrl(
  order: RepairOrder,
  origin: string,
  customBusinessName?: string,
): string {
  const phone = resolveDemoSafeWhatsAppRecipient(order.customerPhone);
  const balance = getOrderBalance(order);
  const cleanOrigin = origin.replace(/\/$/, '');
  const brandName =
    sanitizeBusinessName(customBusinessName) || getEffectiveBusinessName();
  const trackingPath = `/seguimiento/${encodeURIComponent(order.code)}`;
  const trackingUrl =
    brandName !== BUSINESS_CONFIG.name
      ? buildCustomDemoUrl(cleanOrigin, brandName, trackingPath)
      : `${cleanOrigin}${trackingPath}`;
  const firstName = order.customerName.trim().split(/\s+/)[0] || 'hola';

  let statusMessage = '';
  switch (order.status) {
    case 'Recibido':
      statusMessage = `Registramos el ingreso de tu *${order.brandModel}* en ${brandName}. Ya está en cola para revisión.`;
      break;
    case 'En diagnóstico':
      statusMessage = `Tu *${order.brandModel}* se encuentra *en diagnóstico*. Te avisaremos apenas confirmemos el avance de la reparación.`;
      break;
    case 'Esperando repuesto':
      statusMessage = `Tu *${order.brandModel}* está *esperando repuesto*. Apenas llegue al taller continuaremos con la reparación.`;
      break;
    case 'Listo':
      statusMessage = `¡Buenas noticias! Tu *${order.brandModel}* ya está *LISTO para entrega* en ${BUSINESS_CONFIG.address} (${BUSINESS_CONFIG.schedule}).`;
      break;
    case 'Entregado':
      statusMessage = `Gracias por retirar tu *${order.brandModel}* en ${brandName}. Recuerda que cuentas con garantía sobre el servicio realizado.`;
      break;
  }

  const balanceLine =
    balance > 0
      ? `Saldo pendiente: *${formatCurrency(balance)} USD*`
      : 'Estado de pago: *Pagado en su totalidad*';

  const text = [
    `Hola ${firstName}, te escribimos de *${brandName}* respecto a tu orden *${order.code}*.`,
    '',
    statusMessage,
    balanceLine,
    '',
    `Sigue el estado de tu equipo aquí: ${trackingUrl}`,
  ].join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildWorkshopContactWhatsAppUrl(
  code: string,
  customBusinessName?: string,
): string {
  const phone = resolveDemoSafeWhatsAppRecipient(BUSINESS_CONFIG.whatsappPhone);
  const brandName =
    sanitizeBusinessName(customBusinessName) || getEffectiveBusinessName();
  const text = `Hola ${brandName}, quisiera consultar sobre mi orden de reparación *${code}*.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
