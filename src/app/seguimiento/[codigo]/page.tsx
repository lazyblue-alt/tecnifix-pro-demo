'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  SearchX,
  Wrench,
} from 'lucide-react';
import { useBusinessBrand } from '@/components/BusinessBrandProvider';
import {
  DeviceIcon,
  StatusBadge,
  StatusStepIcon,
} from '@/components/StatusBadge';
import { BUSINESS_CONFIG } from '@/config/business';
import {
  buildWorkshopContactWhatsAppUrl,
  formatCurrency,
  formatDateTime,
  getStatusDescription,
  getStatusIndex,
} from '@/lib/order-utils';
import { orderRepository } from '@/lib/storage';
import { ORDER_STATUSES, type PublicOrderTracking } from '@/types/order';

export default function TrackingDetailPage() {
  const params = useParams<{ codigo: string }>();
  const { businessName } = useBusinessBrand();
  const rawCode = Array.isArray(params?.codigo) ? params.codigo[0] : params?.codigo;
  const code = rawCode ? decodeURIComponent(rawCode).toUpperCase() : '';

  const [tracking, setTracking] = useState<PublicOrderTracking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const data = await orderRepository.getPublicTrackingByCode(code);
      if (active) {
        setTracking(data);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [code]);

  const currentStep = tracking ? getStatusIndex(tracking.status) : 0;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 print:min-h-0 print:bg-white">
      <header className="border-b border-slate-200 bg-white print:border-slate-300">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6 print:h-auto print:px-0 print:py-3">
          <Link href="/seguimiento" className="flex items-center gap-3">
            <span className="bg-brand flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm">
              <Wrench className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900 sm:text-base">
                {businessName}
              </p>
              <p className="text-[11px] text-slate-500">
                Estado de reparación
              </p>
            </div>
          </Link>

          <Link
            href="/seguimiento"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 print:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Otra orden
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 sm:py-10 print:max-w-none print:px-0 print:py-4">
        {loading ? (
          <div className="h-80 animate-pulse rounded-3xl border border-slate-200 bg-white" />
        ) : !tracking ? (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <SearchX className="h-7 w-7" />
            </span>
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              No encontramos el código {code}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Verifica que esté escrito exactamente como aparece en tu
              comprobante (por ejemplo, ORD-1002).
            </p>
            <Link
              href="/seguimiento"
              className="bg-brand hover:bg-brand-hover mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Intentar con otro código
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Tarjeta principal */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
                <div>
                  <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-sm font-bold text-slate-900">
                    {tracking.code}
                  </span>
                  <h1 className="mt-2.5 flex items-center gap-2 text-xl font-bold text-slate-900 sm:text-2xl">
                    <DeviceIcon
                      type={tracking.deviceType}
                      className="h-5 w-5 text-slate-500"
                    />
                    {tracking.brandModel}
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Cliente: <span className="font-medium text-slate-700">{tracking.customerLabel}</span> · {tracking.deviceType}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <StatusBadge status={tracking.status} />
                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-400 sm:justify-end">
                    <Clock className="h-3.5 w-3.5" />
                    Actualizado: {formatDateTime(tracking.updatedAt)}
                  </p>
                </div>
              </div>

              {/* Barra de progreso visual (5 etapas) */}
              <div className="mt-6">
                <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Progreso de la reparación
                </p>

                {/* Desktop horizontal */}
                <div className="mt-5 hidden sm:block">
                  <div className="relative grid grid-cols-5 gap-2">
                    {/* Línea de fondo */}
                    <div className="absolute top-5 right-[10%] left-[10%] h-1 rounded-full bg-slate-200" />
                    {/* Línea de progreso */}
                    <div
                      className="bg-brand absolute top-5 left-[10%] h-1 rounded-full transition-all duration-500"
                      style={{
                        width: `${(currentStep / (ORDER_STATUSES.length - 1)) * 80}%`,
                      }}
                    />

                    {ORDER_STATUSES.map((step, index) => {
                      const completed = index < currentStep;
                      const current = index === currentStep;
                      return (
                        <div
                          key={step}
                          className="relative flex flex-col items-center text-center"
                        >
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                              completed
                                ? 'border-brand bg-brand text-white'
                                : current
                                  ? 'border-brand bg-white text-brand ring-4 ring-brand-soft'
                                  : 'border-slate-200 bg-white text-slate-400'
                            }`}
                          >
                            {completed ? (
                              <Check className="h-5 w-5" />
                            ) : (
                              <StatusStepIcon status={step} className="h-4 w-4" />
                            )}
                          </div>
                          <span
                            className={`mt-2.5 text-xs leading-tight font-semibold ${
                              current
                                ? 'text-brand'
                                : completed
                                  ? 'text-slate-800'
                                  : 'text-slate-400'
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Móvil vertical */}
                <ol className="mt-4 space-y-3 sm:hidden">
                  {ORDER_STATUSES.map((step, index) => {
                    const completed = index < currentStep;
                    const current = index === currentStep;
                    return (
                      <li key={step} className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                            completed
                              ? 'border-brand bg-brand text-white'
                              : current
                                ? 'border-brand bg-brand-soft text-brand'
                                : 'border-slate-200 bg-white text-slate-400'
                          }`}
                        >
                          {completed ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <StatusStepIcon status={step} className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            current
                              ? 'text-brand'
                              : completed
                                ? 'text-slate-900'
                                : 'text-slate-400'
                          }`}
                        >
                          {step}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {/* Mensaje descriptivo del estado */}
                <div className="bg-brand-soft border-brand-border mt-6 rounded-2xl border px-4 py-3.5">
                  <p className="text-sm font-medium text-slate-800">
                    {getStatusDescription(tracking.status)}
                  </p>
                </div>
              </div>

              {/* Detalle público de falla */}
              <div className="mt-6">
                <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Trabajo solicitado
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {tracking.reportedIssue}
                </p>
              </div>

              {/* Resumen de pago */}
              <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center sm:gap-4">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Estimado
                  </p>
                  <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums sm:text-lg">
                    {formatCurrency(tracking.estimatedCost)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Abonado
                  </p>
                  <p className="mt-0.5 text-base font-bold text-emerald-700 tabular-nums sm:text-lg">
                    {formatCurrency(tracking.deposit)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Saldo
                  </p>
                  <p
                    className={`mt-0.5 text-base font-bold tabular-nums sm:text-lg ${
                      tracking.balance > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {tracking.balance > 0
                      ? formatCurrency(tracking.balance)
                      : 'Pagado'}
                  </p>
                </div>
              </div>
            </section>

            {/* Contacto con el taller */}
            <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center print:hidden">
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">
                  ¿Tienes dudas sobre tu reparación?
                </p>
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {BUSINESS_CONFIG.address} · {BUSINESS_CONFIG.schedule}
                </p>
              </div>
              <a
                href={buildWorkshopContactWhatsAppUrl(tracking.code, businessName)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                Escribir por WhatsApp
              </a>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
