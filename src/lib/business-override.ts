import { BUSINESS_CONFIG } from '@/config/business';

export const BUSINESS_NAME_PARAM = 'negocio';
export const BUSINESS_NAME_STORAGE_KEY = 'tecnifix_custom_business_name';
const MAX_BUSINESS_NAME_LENGTH = 60;

export function sanitizeBusinessName(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, MAX_BUSINESS_NAME_LENGTH);
}

export function getStoredBusinessName(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(BUSINESS_NAME_STORAGE_KEY);
    const cleaned = sanitizeBusinessName(raw);
    return cleaned || null;
  } catch {
    return null;
  }
}

export function saveStoredBusinessName(name: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = sanitizeBusinessName(name);
  try {
    if (cleaned) {
      window.sessionStorage.setItem(BUSINESS_NAME_STORAGE_KEY, cleaned);
    } else {
      window.sessionStorage.removeItem(BUSINESS_NAME_STORAGE_KEY);
    }
  } catch {
    // Ignorar si sessionStorage no está disponible
  }
}

export function clearStoredBusinessName(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(BUSINESS_NAME_STORAGE_KEY);
  } catch {
    // Ignorar si sessionStorage no está disponible
  }
}

export function getEffectiveBusinessName(): string {
  return getStoredBusinessName() ?? BUSINESS_CONFIG.name;
}

export function buildCustomDemoUrl(
  origin: string,
  workshopName: string,
  path = '/',
): string {
  const cleanOrigin = origin.replace(/\/$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const cleanName = sanitizeBusinessName(workshopName);

  if (!cleanName) {
    return `${cleanOrigin}${cleanPath}`;
  }

  const params = new URLSearchParams({ [BUSINESS_NAME_PARAM]: cleanName });
  return `${cleanOrigin}${cleanPath}?${params.toString()}`;
}
