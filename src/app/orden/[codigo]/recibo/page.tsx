'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Wrench,
} from 'lucide-react';
import { useBusinessBrand } from '@/components/BusinessBrandProvider';
import { DeviceIcon, StatusBadge } from '@/components/StatusBadge';
import { BUSINESS_CONFIG } from '@/config/business';
import { buildCustomDemoUrl } from '@/lib/business-override';
import {
  buildCustomerWhatsAppUrl,
  formatCurrency,
  formatDateTime,
  getOrderBalance,
} from '@/lib/order-utils';
import { orderRepository } from '@/lib/storage';
import type { RepairOrder } from '@/types/order';

export default function ReceiptPage() {
  const params = useParams<{ codigo: string }>();
  const { businessName, isCustomName } = useBusinessBrand();
  const rawCode = Array.isArray(params?.codigo) ? params.codigo[0] : params?.codigo;
  const code = rawCode ? decodeURIComponent(rawCode) : '';

  const [order, setOrder] = useState<RepairOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
    let active = true;
    const load = async () => {
      const found = await orderRepository.getByCode(code);
      if (active) {
        setOrder(found);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [code]);

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = () => {
    if (!order) return;
    const url = buildCustomerWhatsAppUrl(order, origin, businessName);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900">
            Comprobante no encontrado
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            No encontramos ninguna orden con el código{' '}
            <span className="font-mono font-semibold text-slate-800">{code}</span>.
          </p>
          <Link
            href="/"
            className="bg-brand hover:bg-brand-hover mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al panel
          </Link>
        </div>
      </div>
    );
  }

  const balance = getOrderBalance(order);
  const trackingPath = `/seguimiento/${encodeURIComponent(order.code)}`;
  const fullTrackingUrl = origin
    ? isCustomName
      ? buildCustomDemoUrl(origin, businessName, trackingPath)
      : `${origin}${trackingPath}`
    : trackingPath;

  return (
    <div className="min-h-screen bg-slate-100 py-5 sm:py-8 print:min-h-0 print:bg-white print:py-0">
      {/* Barra de acciones (oculta al imprimir) */}
      <div className="no-print mx-auto mb-4 flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al panel
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="bg-brand hover:bg-brand-hover inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </button>
        </div>
      </div>

      {/* Hoja de comprobante imprimible */}
      <div className="px-4 print:px-0">
        <article className="receipt-sheet mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 print:break-inside-avoid">
          {/* Encabezado del taller */}
          <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start print:gap-3 print:pb-4">
            <div className="flex items-start gap-3.5">
              <div className="bg-brand flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white">
                <Wrench className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {businessName}
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  {BUSINESS_CONFIG.tagline}
                </p>
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {BUSINESS_CONFIG.address}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {BUSINESS_CONFIG.phoneDisplay}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {BUSINESS_CONFIG.schedule}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left sm:text-right">
              <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Comprobante de orden
              </p>
              <p className="mt-0.5 font-mono text-2xl font-bold text-slate-900">
                {order.code}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ingreso: {formatDateTime(order.createdAt)}
              </p>
              <div className="mt-2 sm:flex sm:justify-end">
                <StatusBadge status={order.status} />
              </div>
            </div>
          </header>

          {/* Cliente y Equipo */}
          <section className="mt-6 grid gap-4 sm:grid-cols-2 print:mt-4 print:grid-cols-2 print:gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 print:p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Datos del cliente
              </p>
              <p className="mt-1.5 text-base font-bold text-slate-900">
                {order.customerName}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                WhatsApp: {order.customerPhone}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 print:p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Equipo ingresado
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-base font-bold text-slate-900">
                <DeviceIcon type={order.deviceType} className="h-4 w-4 text-slate-500" />
                <span>{order.brandModel}</span>
              </div>
              <p className="mt-0.5 text-sm text-slate-600">
                Categoría: {order.deviceType}
              </p>
            </div>
          </section>

          {/* Falla reportada (sin notas internas) */}
          <section className="mt-6 print:mt-4">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Falla reportada / Trabajo solicitado
            </h2>
            <div className="mt-2 rounded-xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 print:mt-1.5 print:p-3">
              {order.reportedIssue}
            </div>
          </section>

          {/* Resumen financiero */}
          <section className="mt-6 print:mt-4">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Detalle de pago ({BUSINESS_CONFIG.currencyCode})
            </h2>
            <div className="mt-2 overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-3 text-slate-600">
                      Costo estimado de reparación
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(order.estimatedCost)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-slate-600">
                      Total abonado / pagado
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums">
                      − {formatCurrency(order.deposit)}
                    </td>
                  </tr>
                  <tr className={balance > 0 ? 'bg-amber-50/80' : 'bg-emerald-50/80'}>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      {balance > 0 ? 'Saldo pendiente por cobrar' : 'Estado de pago'}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right text-lg font-bold tabular-nums ${
                        balance > 0 ? 'text-amber-800' : 'text-emerald-700'
                      }`}
                    >
                      {balance > 0 ? (
                        `${formatCurrency(balance)} ${BUSINESS_CONFIG.currencyCode}`
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-5 w-5" />
                          PAGADO
                        </span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {order.payments.length > 0 && (
              <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-[11px] font-semibold text-slate-500">
                  Movimientos registrados:
                </p>
                <ul className="mt-1.5 space-y-1">
                  {order.payments.map((payment) => (
                    <li
                      key={payment.id}
                      className="flex items-center justify-between gap-2 text-xs text-slate-600"
                    >
                      <span>
                        {payment.note} · {formatDateTime(payment.date)}
                      </span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        {formatCurrency(payment.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Enlace de seguimiento público */}
          <section className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 print:mt-4 print:py-2.5">
            <p className="text-xs font-semibold text-slate-700">
              Consulta el estado de tu equipo en línea:
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs break-all text-slate-600">
                {fullTrackingUrl}
              </span>
              <Link
                href={trackingPath}
                className="no-print text-brand inline-flex items-center gap-1 text-xs font-semibold hover:underline print:hidden"
              >
                Abrir seguimiento
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </section>

          {/* Términos de garantía */}
          <section className="mt-6 border-t border-slate-200 pt-5 print:mt-4 print:pt-3">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Términos y condiciones de garantía
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-slate-600 print:mt-1.5 print:space-y-0.5 print:text-[10.5px]">
              {BUSINESS_CONFIG.warrantyTerms.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ul>
          </section>

          {/* Líneas de firma */}
          <section className="mt-10 grid grid-cols-2 gap-8 pt-6 text-center print:mt-8 print:pt-4">
            <div>
              <div className="mx-auto w-full max-w-[200px] border-t border-slate-400 pt-2">
                <p className="text-xs font-semibold text-slate-700">
                  Firma del cliente
                </p>
                <p className="text-[11px] text-slate-400">
                  Acepta condiciones de servicio
                </p>
              </div>
            </div>
            <div>
              <div className="mx-auto w-full max-w-[200px] border-t border-slate-400 pt-2">
                <p className="text-xs font-semibold text-slate-700">
                  Recibido por taller
                </p>
                <p className="text-[11px] text-slate-400">{businessName}</p>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
