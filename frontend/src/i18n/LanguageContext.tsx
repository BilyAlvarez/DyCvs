import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Idioma } from '../types';
import { translations, type Dict } from './translations';

interface LanguageContextValue {
  idioma: Idioma;
  setIdioma: (l: Idioma) => void;
  t: Dict;
}

const noop = () => undefined;

const LanguageContext = createContext<LanguageContextValue>({ idioma: 'es', setIdioma: noop, t: translations.es });

export function LanguageProvider({
  idioma = 'es',
  setIdioma = noop,
  children,
}: {
  idioma?: Idioma;
  setIdioma?: (l: Idioma) => void;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ idioma, setIdioma, t: translations[idioma] }), [idioma, setIdioma]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
