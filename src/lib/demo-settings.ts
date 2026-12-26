export const DEMO_TEST_WHATSAPP_STORAGE_KEY = 'tecnifix_demo_test_whatsapp';

export function getDemoTestWhatsApp(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(DEMO_TEST_WHATSAPP_STORAGE_KEY) ?? '').trim();
  } catch {
    return '';
  }
}

export function setDemoTestWhatsApp(phone: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = phone.trim();
  try {
    if (cleaned) {
      window.localStorage.setItem(DEMO_TEST_WHATSAPP_STORAGE_KEY, cleaned);
    } else {
      window.localStorage.removeItem(DEMO_TEST_WHATSAPP_STORAGE_KEY);
    }
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

export function clearDemoTestWhatsApp(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DEMO_TEST_WHATSAPP_STORAGE_KEY);
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

/**
 * Detecta teléfonos ficticios de demo (ej. +593 99 000 0001).
 */
export function isDemoDummyPhone(phone: string): boolean {
  const normalizedSpaces = phone.replace(/\s+/g, ' ');
  if (normalizedSpaces.includes('000 000')) {
    return true;
  }
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.includes('000000');
}
