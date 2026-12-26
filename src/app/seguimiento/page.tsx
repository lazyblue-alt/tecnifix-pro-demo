'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Search, Wrench } from 'lucide-react';
import { useBusinessBrand } from '@/components/BusinessBrandProvider';

const DEMO_CODES = ['ORD-1001', 'ORD-1002', 'ORD-1004'];

export default function TrackingSearchPage() {
  const router = useRouter();
  const { businessName } = useBusinessBrand();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError('Ingresa tu código de orden (por ejemplo, ORD-1002).');
      return;
    }
    setError(null);
    router.push(`/seguimiento/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header público limpio */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/seguimiento" className="flex items-center gap-3">
            <span className="bg-brand flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm">
              <Wrench className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900 sm:text-base">
                {businessName}
              </p>
              <p className="text-[11px] text-slate-500">
                Consulta en línea para clientes
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 print:hidden"
          >
            Acceso taller
          </Link>
        </div>
      </header>

      {/* Buscador principal */}
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="bg-brand-soft text-brand inline-flex h-12 w-12 items-center justify-center rounded-2xl">
            <Search className="h-6 w-6" />
          </span>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Seguimiento de tu equipo
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            Ingresa el código que figura en tu comprobante o mensaje de WhatsApp
            para conocer el estado actual de tu reparación.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div>
              <label
                htmlFor="tracking-code"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Código de orden
              </label>
              <input
                id="tracking-code"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  if (error) setError(null);
                }}
                placeholder="Ej. ORD-1002"
                autoComplete="off"
                className="focus:border-brand focus:ring-brand-soft w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-base font-bold tracking-wide text-slate-900 uppercase outline-none placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case focus:bg-white focus:ring-4"
              />
              {error && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
              )}
            </div>

            <button
              type="submit"
              className="bg-brand hover:bg-brand-hover flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors"
            >
              Consultar estado
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs text-slate-500">
              Códigos de ejemplo para probar la demo:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMO_CODES.map((sample) => (
                <Link
                  key={sample}
                  href={`/seguimiento/${sample}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
                >
                  {sample}
                </Link>
              ))}
            </div>
          </div>

          <p className="mt-5 flex items-center gap-1.5 text-[11px] text-slate-400">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            Por privacidad, solo se muestra información básica de la orden consultada.
          </p>
        </div>
      </main>
    </div>
  );
}
