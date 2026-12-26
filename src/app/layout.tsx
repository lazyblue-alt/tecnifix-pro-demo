import type { Metadata, Viewport } from 'next';
import { BusinessBrandProvider } from '@/components/BusinessBrandProvider';
import { BUSINESS_CONFIG } from '@/config/business';
import { getBrandCssVariables } from '@/lib/color';
import './globals.css';

const siteTitle = `${BUSINESS_CONFIG.name} — ${BUSINESS_CONFIG.tagline}`;
const siteDescription = `Sistema de gestión de órdenes de reparación, recibos imprimibles y seguimiento en línea para ${BUSINESS_CONFIG.name}.`;

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: 'website',
    locale: 'es_EC',
    siteName: BUSINESS_CONFIG.name,
  },
  twitter: {
    card: 'summary',
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: BUSINESS_CONFIG.accentColor,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" style={getBrandCssVariables(BUSINESS_CONFIG.accentColor)}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <BusinessBrandProvider>{children}</BusinessBrandProvider>
      </body>
    </html>
  );
}
