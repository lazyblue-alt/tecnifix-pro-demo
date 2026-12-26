export interface BusinessConfig {
  /** Nombre comercial del taller */
  name: string;
  /** Eslogan corto que aparece en el encabezado y comprobante */
  tagline: string;
  /** Teléfono de WhatsApp del taller (solo dígitos, con código de país para wa.me) */
  whatsappPhone: string;
  /** Teléfono formateado para mostrar en pantalla y recibos */
  phoneDisplay: string;
  /** Código de país por defecto para normalizar números locales (<=10 dígitos) */
  defaultCountryCode: string;
  /** Dirección física del local */
  address: string;
  /** Horario de atención */
  schedule: string;
  /** Símbolo monetario */
  currency: string;
  /** Código ISO de la moneda */
  currencyCode: string;
  /** Color de acento hexadecimal (#RRGGBB) aplicado en toda la app */
  accentColor: string;
  /** Términos breves de garantía impresos en el comprobante */
  warrantyTerms: string[];
}

/**
 * Única fuente de verdad para personalizar la marca del taller.
 * Cambia estos valores y toda la aplicación se actualizará automáticamente.
 */
export const BUSINESS_CONFIG: BusinessConfig = {
  name: 'TecniFix Pro',
  tagline: 'Servicio Técnico Especializado',
  whatsappPhone: '593990000000',
  phoneDisplay: '+593 99 000 0000',
  defaultCountryCode: '593',
  address: 'Av. Central 450, Local 12, Zona Centro',
  schedule: 'Lun a Sáb · 9:00 a 19:00',
  currency: '$',
  currencyCode: 'USD',
  accentColor: '#2563EB',
  warrantyTerms: [
    'Garantía de 90 días en el repuesto reemplazado y mano de obra asociada a la reparación.',
    'La garantía no cubre daños por humedad, golpes, caídas, sobrecargas o manipulación de terceros.',
    'Es indispensable presentar este comprobante o el código de orden para retirar el equipo.',
    'Los equipos no retirados luego de 30 días de notificada su entrega podrán generar recargo de custodia.',
  ],
};
