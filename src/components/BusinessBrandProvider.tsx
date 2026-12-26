'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';
import { BUSINESS_CONFIG } from '@/config/business';
import {
  BUSINESS_NAME_PARAM,
  clearStoredBusinessName,
  getStoredBusinessName,
  sanitizeBusinessName,
  saveStoredBusinessName,
} from '@/lib/business-override';

interface BusinessBrandContextValue {
  businessName: string;
  isCustomName: boolean;
  setCustomBusinessName: (name: string) => void;
  resetCustomBusinessName: () => void;
}

const BusinessBrandContext = createContext<BusinessBrandContextValue>({
  businessName: BUSINESS_CONFIG.name,
  isCustomName: false,
  setCustomBusinessName: () => {},
  resetCustomBusinessName: () => {},
});

export function BusinessBrandProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [businessName, setBusinessName] = useState<string>(BUSINESS_CONFIG.name);
  const [isCustomName, setIsCustomName] = useState(false);

  // Leer ?negocio=... de window.location.search sin useSearchParams()
  // para mantener compatibilidad con rutas prerenderizadas estáticamente.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.has(BUSINESS_NAME_PARAM)) {
      const cleaned = sanitizeBusinessName(params.get(BUSINESS_NAME_PARAM));
      if (cleaned) {
        saveStoredBusinessName(cleaned);
        setBusinessName(cleaned);
        setIsCustomName(true);
      } else {
        clearStoredBusinessName();
        setBusinessName(BUSINESS_CONFIG.name);
        setIsCustomName(false);
      }
      return;
    }

    const stored = getStoredBusinessName();
    if (stored) {
      setBusinessName(stored);
      setIsCustomName(true);
    } else {
      setBusinessName(BUSINESS_CONFIG.name);
      setIsCustomName(false);
    }
  }, [pathname]);

  useEffect(() => {
    document.title = `${businessName} — ${BUSINESS_CONFIG.tagline}`;
  }, [businessName]);

  const setCustomBusinessName = useCallback((name: string) => {
    const cleaned = sanitizeBusinessName(name);
    if (!cleaned) {
      clearStoredBusinessName();
      setBusinessName(BUSINESS_CONFIG.name);
      setIsCustomName(false);
      return;
    }
    saveStoredBusinessName(cleaned);
    setBusinessName(cleaned);
    setIsCustomName(true);
  }, []);

  const resetCustomBusinessName = useCallback(() => {
    clearStoredBusinessName();
    setBusinessName(BUSINESS_CONFIG.name);
    setIsCustomName(false);
  }, []);

  const value = useMemo(
    () => ({
      businessName,
      isCustomName,
      setCustomBusinessName,
      resetCustomBusinessName,
    }),
    [businessName, isCustomName, setCustomBusinessName, resetCustomBusinessName],
  );

  return (
    <BusinessBrandContext.Provider value={value}>
      {children}
    </BusinessBrandContext.Provider>
  );
}

export function useBusinessBrand() {
  return useContext(BusinessBrandContext);
}
