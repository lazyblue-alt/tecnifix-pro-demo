'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Plus,
  SearchCheck,
  Settings,
  Wrench,
} from 'lucide-react';
import { useBusinessBrand } from '@/components/BusinessBrandProvider';
import { BUSINESS_CONFIG } from '@/config/business';

interface AppShellProps {
  children: React.ReactNode;
  onNewOrder?: () => void;
}

export function AppShell({ children, onNewOrder }: AppShellProps) {
  const pathname = usePathname();
  const { businessName } = useBusinessBrand();

  const navItems = [
    { href: '/', label: 'Panel', mobileLabel: 'Taller', icon: LayoutDashboard },
    {
      href: '/seguimiento',
      label: 'Seguimiento',
      mobileLabel: 'Seguimiento',
      icon: SearchCheck,
    },
    { href: '/ajustes', label: 'Ajustes', mobileLabel: 'Ajustes', icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header superior */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <div className="bg-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm">
              <Wrench className="h-5 w-5" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-slate-900 sm:text-base">
                {businessName}
              </p>
              <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                {BUSINESS_CONFIG.tagline}
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand-soft text-brand'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {onNewOrder ? (
              <button
                type="button"
                onClick={onNewOrder}
                className="bg-brand hover:bg-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Nueva orden</span>
                <span className="sm:hidden">Nueva</span>
              </button>
            ) : (
              <Link
                href="/"
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 md:inline-flex"
              >
                <LayoutDashboard className="h-4 w-4" />
                Ir al panel
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="mx-auto max-w-7xl px-4 py-5 pb-24 sm:px-6 sm:py-6 md:pb-12 lg:px-8">
        {children}
      </main>

      {/* Navegación inferior fija en móvil */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
        aria-label="Navegación móvil"
      >
        <div
          className={`mx-auto grid max-w-lg ${onNewOrder ? 'grid-cols-4' : 'grid-cols-3'}`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-brand' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.mobileLabel}</span>
              </Link>
            );
          })}
          {onNewOrder && (
            <button
              type="button"
              onClick={onNewOrder}
              className="text-brand flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold"
            >
              <span className="bg-brand flex h-6 w-6 items-center justify-center rounded-full text-white shadow-sm">
                <Plus className="h-4 w-4" />
              </span>
              <span>Orden</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
