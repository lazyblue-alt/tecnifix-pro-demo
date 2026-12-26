'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  Link2,
  MessageCircle,
  Palette,
  RotateCcw,
  Store,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useBusinessBrand } from '@/components/BusinessBrandProvider';
import { Toast } from '@/components/Toast';
import { BUSINESS_CONFIG } from '@/config/business';
import {
  buildCustomDemoUrl,
  sanitizeBusinessName,
} from '@/lib/business-override';
import {
  clearDemoTestWhatsApp,
  getDemoTestWhatsApp,
  setDemoTestWhatsApp,
} from '@/lib/demo-settings';
import { orderRepository } from '@/lib/storage';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Continuar con fallback
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function SettingsPage() {
  const { businessName, isCustomName, resetCustomBusinessName } =
    useBusinessBrand();

  const [origin, setOrigin] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [copied, setCopied] = useState(false);

  const [testWhatsAppInput, setTestWhatsAppInput] = useState('');
  const [savedTestWhatsApp, setSavedTestWhatsApp] = useState('');

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    const storedPhone = getDemoTestWhatsApp();
    setTestWhatsAppInput(storedPhone);
    setSavedTestWhatsApp(storedPhone);
  }, []);

  const cleanedInput = sanitizeBusinessName(customInput);
  const generatedUrl = buildCustomDemoUrl(
    origin || 'https://tu-dominio.com',
    cleanedInput,
    '/',
  );
  const previewPath = cleanedInput
    ? buildCustomDemoUrl('', cleanedInput, '/')
    : '/';
  const shareWhatsAppUrl = `https://wa.me/?text=${encodeURIComponent(
    cleanedInput
      ? `¡Hola! Te preparé esta demo personalizada para *${cleanedInput}*:\n${generatedUrl}`
      : `¡Hola! Te comparto esta demo de gestión para taller técnico:\n${generatedUrl}`,
  )}`;

  const handleCopyUrl = async () => {
    const ok = await copyTextToClipboard(generatedUrl);
    if (ok) {
      setCopied(true);
      setToastMessage('Enlace copiado y listo para enviar por WhatsApp.');
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      setToastMessage('No se pudo copiar automáticamente. Cópialo manualmente.');
    }
  };

  const handleResetBrandName = () => {
    resetCustomBusinessName();
    setToastMessage(`Nombre restaurado a "${BUSINESS_CONFIG.name}".`);
  };

  const handleSaveTestWhatsApp = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = testWhatsAppInput.trim();
    if (!cleaned) {
      clearDemoTestWhatsApp();
      setSavedTestWhatsApp('');
      setToastMessage(
        'Número de prueba eliminado. Las órdenes demo abrirán wa.me sin destinatario fijo.',
      );
      return;
    }
    setDemoTestWhatsApp(cleaned);
    setSavedTestWhatsApp(cleaned);
    setToastMessage('Número de WhatsApp para pruebas guardado.');
  };

  const handleClearTestWhatsApp = () => {
    clearDemoTestWhatsApp();
    setTestWhatsAppInput('');
    setSavedTestWhatsApp('');
    setToastMessage(
      'Número de prueba eliminado. Las órdenes demo abrirán wa.me sin destinatario fijo.',
    );
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await orderRepository.resetDemoData();
      setConfirmReset(false);
      setToastMessage('Se restauraron las 8 órdenes de demostración.');
    } finally {
      setResetting(false);
    }
  };

  const brandFields = [
    { label: 'Eslogan', value: BUSINESS_CONFIG.tagline },
    { label: 'Teléfono visible', value: BUSINESS_CONFIG.phoneDisplay },
    { label: 'WhatsApp (wa.me)', value: BUSINESS_CONFIG.whatsappPhone },
    { label: 'Dirección', value: BUSINESS_CONFIG.address },
    { label: 'Horario', value: BUSINESS_CONFIG.schedule },
    {
      label: 'Moneda',
      value: `${BUSINESS_CONFIG.currency} (${BUSINESS_CONFIG.currencyCode})`,
    },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Ajustes del taller
          </h1>
          <p className="text-sm text-slate-500">
            Genera enlaces personalizados para demos, revisa la marca activa y
            administra los datos de ejemplo.
          </p>
        </div>

        {/* Generador de enlace personalizado */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="bg-brand-soft text-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Link2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Generar enlace personalizado para prospecto
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Escribe el nombre de un taller y copia la URL lista para enviar
                por WhatsApp. El nombre se mantiene activo al navegar al recibo
                y a{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                  /seguimiento
                </code>
                .
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="custom-workshop-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Nombre del taller
              </label>
              <input
                id="custom-workshop-name"
                type="text"
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value);
                  if (copied) setCopied(false);
                }}
                placeholder="Ej. FixPhone Express"
                maxLength={60}
                className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600">
                URL generada
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs break-all text-slate-800 select-all">
                {generatedUrl}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="bg-brand hover:bg-brand-hover inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    ¡Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copiar enlace
                  </>
                )}
              </button>

              <a
                href={shareWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar por WhatsApp
              </a>

              <Link
                href={previewPath}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ExternalLink className="h-4 w-4" />
                Probar enlace
              </Link>
            </div>
          </div>
        </section>

        {/* Número de WhatsApp para pruebas de demo */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Número de WhatsApp para pruebas de demo
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Opcional. Si lo dejas vacío, las órdenes de ejemplo con números
                ficticios (<code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-slate-700">000 000</code>) abrirán{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-slate-700">wa.me/?text=...</code>{' '}
                para que elijas tu propio chat y nunca contactar a terceros.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSaveTestWhatsApp}
            className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <input
              type="tel"
              value={testWhatsAppInput}
              onChange={(e) => setTestWhatsAppInput(e.target.value)}
              placeholder="Ej. +593 99 123 4567"
              aria-label="Número de WhatsApp para pruebas de demo"
              className="focus:border-brand focus:ring-brand-soft flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-4"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="bg-brand hover:bg-brand-hover rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
              >
                Guardar
              </button>
              {savedTestWhatsApp && (
                <button
                  type="button"
                  onClick={handleClearTestWhatsApp}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                >
                  Quitar
                </button>
              )}
            </div>
          </form>

          <p className="mt-2.5 text-xs text-slate-500">
            {savedTestWhatsApp ? (
              <>
                Activo para pruebas:{' '}
                <span className="font-mono font-semibold text-slate-800">
                  {savedTestWhatsApp}
                </span>
                . Las órdenes nuevas con número real seguirán usando el número del
                cliente.
              </>
            ) : (
              'Sin número de prueba: las órdenes ficticias abrirán WhatsApp sin destinatario fijo.'
            )}
          </p>
        </section>

        {/* Marca personalizable */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="bg-brand-soft text-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Marca personalizable en 1 archivo
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Los valores base se leen desde{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                  src/config/business.ts
                </code>
                .
              </p>
            </div>
          </div>

          <dl className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/60">
            <div className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="text-xs font-medium text-slate-500">
                Nombre del negocio
              </dt>
              <dd className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                <span>{businessName}</span>
                {isCustomName && (
                  <>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      Personalizado por URL
                    </span>
                    <button
                      type="button"
                      onClick={handleResetBrandName}
                      className="text-brand text-xs font-semibold hover:underline"
                    >
                      Restaurar por defecto
                    </button>
                  </>
                )}
              </dd>
            </div>

            {brandFields.map((field) => (
              <div
                key={field.label}
                className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center"
              >
                <dt className="text-xs font-medium text-slate-500">
                  {field.label}
                </dt>
                <dd className="text-sm font-semibold text-slate-900">
                  {field.value}
                </dd>
              </div>
            ))}
            <div className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Palette className="h-3.5 w-3.5" />
                Color de acento
              </dt>
              <dd className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <span
                  className="inline-block h-5 w-5 rounded-md border border-black/10"
                  style={{ backgroundColor: BUSINESS_CONFIG.accentColor }}
                />
                <span className="font-mono">{BUSINESS_CONFIG.accentColor}</span>
              </dd>
            </div>
          </dl>

          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-600">
              Términos de garantía en el comprobante:
            </p>
            <ul className="mt-2 space-y-1.5">
              {BUSINESS_CONFIG.warrantyTerms.map((term) => (
                <li
                  key={term}
                  className="flex items-start gap-2 text-xs text-slate-600"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Estado de almacenamiento / Fase 2 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Almacenamiento local (Fase 1)
              </h2>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
                Los cambios se guardan automáticamente en{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                  localStorage
                </code>{' '}
                mediante la capa de repositorio en{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                  src/lib/storage.ts
                </code>
                , lista para conectar Supabase en la Fase 2 sin modificar la
                interfaz.
              </p>
            </div>
          </div>

          {/* Botón discreto para restaurar datos de demo */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              ¿Terminaste una presentación? Vuelve al estado inicial con 8
              órdenes de ejemplo.
            </p>

            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDemo}
                  disabled={resetting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {resetting ? 'Restaurando...' : 'Confirmar restauración'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar datos de demo
              </button>
            )}
          </div>
        </section>
      </div>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </AppShell>
  );
}
