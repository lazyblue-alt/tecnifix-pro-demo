'use client';

import { useEffect, useState } from 'react';
import { Banknote, X } from 'lucide-react';
import { BUSINESS_CONFIG } from '@/config/business';
import { formatCurrency, getOrderBalance, roundCurrency } from '@/lib/order-utils';
import type { RepairOrder } from '@/types/order';

interface PaymentModalProps {
  order: RepairOrder | null;
  onClose: () => void;
  onConfirm: (orderId: string, amount: number, note?: string) => Promise<void>;
}

export function PaymentModal({ order, onClose, onConfirm }: PaymentModalProps) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!order) return;
    const balance = getOrderBalance(order);
    setAmount(balance > 0 ? balance.toFixed(2) : '');
    setNote(balance > 0 ? 'Pago de saldo pendiente' : 'Abono adicional');
    setError(null);
  }, [order]);

  useEffect(() => {
    if (!order) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const balance = getOrderBalance(order);
  const parsedAmount = Number.parseFloat(amount || '0');
  const displayAmount =
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Ingresa un monto mayor a cero.');
      return;
    }

    setSaving(true);
    try {
      await onConfirm(order.id, roundCurrency(parsedAmount), note.trim() || undefined);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo registrar el pago.',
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
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Banknote className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="payment-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Registrar pago · {order.code}
              </h2>
              <p className="text-xs text-slate-500">{order.customerName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center">
            <div>
              <p className="text-[11px] text-slate-500">Total</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {formatCurrency(order.estimatedCost)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Abonado</p>
              <p className="text-sm font-bold text-slate-700 tabular-nums">
                {formatCurrency(order.deposit)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Saldo</p>
              <p className="text-sm font-bold text-amber-700 tabular-nums">
                {formatCurrency(balance)}
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monto a cobrar ({BUSINESS_CONFIG.currencyCode})
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-medium text-slate-400">
                {BUSINESS_CONFIG.currency}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
                className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-8 text-base font-bold text-slate-900 tabular-nums outline-none focus:ring-4"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Concepto (opcional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ej. Pago de saldo pendiente"
              className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving
                ? 'Registrando...'
                : `Registrar pago (${formatCurrency(displayAmount)})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
