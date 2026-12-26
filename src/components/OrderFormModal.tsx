'use client';

import { useEffect, useState } from 'react';
import { Lock, Trash2, X } from 'lucide-react';
import { DeviceIcon } from '@/components/StatusBadge';
import { BUSINESS_CONFIG } from '@/config/business';
import { formatCurrency, roundCurrency } from '@/lib/order-utils';
import {
  DEVICE_TYPES,
  ORDER_STATUSES,
  type CreateOrderInput,
  type DeviceType,
  type OrderStatus,
  type RepairOrder,
} from '@/types/order';

interface OrderFormModalProps {
  open: boolean;
  order: RepairOrder | null;
  onClose: () => void;
  onSubmit: (data: CreateOrderInput, editingOrderId?: string) => Promise<void>;
  onDelete?: (orderId: string) => Promise<void>;
}

export function OrderFormModal({
  open,
  order,
  onClose,
  onSubmit,
  onDelete,
}: OrderFormModalProps) {
  const isEditing = Boolean(order);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deviceType, setDeviceType] = useState<DeviceType>('Celular');
  const [brandModel, setBrandModel] = useState('');
  const [reportedIssue, setReportedIssue] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [deposit, setDeposit] = useState('');
  const [status, setStatus] = useState<OrderStatus>('Recibido');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmDelete(false);
    if (order) {
      setCustomerName(order.customerName);
      setCustomerPhone(order.customerPhone);
      setDeviceType(order.deviceType);
      setBrandModel(order.brandModel);
      setReportedIssue(order.reportedIssue);
      setInternalNotes(order.internalNotes);
      setEstimatedCost(String(order.estimatedCost));
      setDeposit(String(order.deposit));
      setStatus(order.status);
    } else {
      setCustomerName('');
      setCustomerPhone('');
      setDeviceType('Celular');
      setBrandModel('');
      setReportedIssue('');
      setInternalNotes('');
      setEstimatedCost('');
      setDeposit('0');
      setStatus('Recibido');
    }
  }, [open, order]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const parsedCost = Number.parseFloat(estimatedCost || '0');
  const parsedDeposit = Number.parseFloat(deposit || '0');
  const safeCost = Number.isFinite(parsedCost) && parsedCost >= 0 ? parsedCost : 0;
  const safeDeposit =
    Number.isFinite(parsedDeposit) && parsedDeposit >= 0 ? parsedDeposit : 0;
  const previewBalance = Math.max(0, roundCurrency(safeCost - safeDeposit));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError('Ingresa el nombre del cliente.');
      return;
    }
    if (!customerPhone.trim()) {
      setError('Ingresa el número de WhatsApp del cliente.');
      return;
    }
    if (!brandModel.trim()) {
      setError('Ingresa la marca y el modelo del equipo.');
      return;
    }
    if (!reportedIssue.trim()) {
      setError('Describe brevemente la falla reportada.');
      return;
    }
    if (!Number.isFinite(parsedCost) || parsedCost < 0) {
      setError('El costo estimado debe ser un monto válido mayor o igual a 0.');
      return;
    }
    if (!Number.isFinite(parsedDeposit) || parsedDeposit < 0) {
      setError('El abono debe ser un monto válido mayor o igual a 0.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit(
        {
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          deviceType,
          brandModel: brandModel.trim(),
          reportedIssue: reportedIssue.trim(),
          internalNotes: internalNotes.trim(),
          estimatedCost: roundCurrency(parsedCost),
          deposit: roundCurrency(parsedDeposit),
          status,
        },
        order?.id,
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo guardar la orden.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!order || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(order.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo eliminar la orden.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl sm:rounded-2xl">
        {/* Header modal */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="order-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditing ? `Editar orden ${order?.code}` : 'Nueva orden de trabajo'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Actualiza el estado, diagnóstico o montos de la reparación.'
                : 'El código secuencial (ej. ORD-1009) se generará automáticamente.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Formulario con scroll */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-5">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Cliente y WhatsApp */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nombre del cliente *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. María González"
                  className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  WhatsApp (local o internacional) *
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Ej. +593 99 123 4567"
                  className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
                />
              </div>
            </div>

            {/* Tipo de equipo */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tipo de equipo
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DEVICE_TYPES.map((type) => {
                  const active = deviceType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDeviceType(type)}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        active
                          ? 'border-brand bg-brand-soft text-brand'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <DeviceIcon type={type} className="h-4 w-4" />
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Marca/Modelo y Estado */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Marca y modelo *
                </label>
                <input
                  type="text"
                  value={brandModel}
                  onChange={(e) => setBrandModel(e.target.value)}
                  placeholder="Ej. iPhone 13 Pro / PS5 / ASUS VivoBook"
                  className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Estado actual
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OrderStatus)}
                  className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Falla reportada */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Falla reportada *
              </label>
              <textarea
                rows={2}
                value={reportedIssue}
                onChange={(e) => setReportedIssue(e.target.value)}
                placeholder="Describe el problema indicado por el cliente..."
                className="focus:border-brand focus:ring-brand-soft w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
              />
            </div>

            {/* Notas internas */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Notas internas
                </label>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  <Lock className="h-3 w-3" />
                  Privado · Solo taller
                </span>
              </div>
              <textarea
                rows={2}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Diagnóstico técnico, proveedor, clave de desbloqueo, observaciones..."
                className="focus:border-brand focus:ring-brand-soft w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:bg-white focus:ring-4"
              />
            </div>

            {/* Montos USD */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Costo estimado ({BUSINESS_CONFIG.currencyCode})
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-slate-400">
                      {BUSINESS_CONFIG.currency}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={estimatedCost}
                      onChange={(e) => setEstimatedCost(e.target.value)}
                      placeholder="0.00"
                      className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-7 text-sm font-medium text-slate-900 tabular-nums outline-none focus:ring-4"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {isEditing ? 'Total abonado' : 'Abono inicial'} ({BUSINESS_CONFIG.currencyCode})
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-slate-400">
                      {BUSINESS_CONFIG.currency}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={deposit}
                      onChange={(e) => setDeposit(e.target.value)}
                      placeholder="0.00"
                      className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-7 text-sm font-medium text-slate-900 tabular-nums outline-none focus:ring-4"
                    />
                  </div>
                </div>
                <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2">
                  <span className="text-[11px] font-medium text-slate-500">
                    Saldo pendiente
                  </span>
                  <span
                    className={`text-lg font-bold tabular-nums ${
                      previewBalance > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {formatCurrency(previewBalance)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer acciones */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              {isEditing && onDelete && (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-rose-700">
                      ¿Eliminar orden?
                    </span>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={saving}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                      Sí, eliminar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar orden
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-brand hover:bg-brand-hover rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors disabled:opacity-60"
              >
                {saving
                  ? 'Guardando...'
                  : isEditing
                    ? 'Guardar cambios'
                    : 'Crear orden'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
