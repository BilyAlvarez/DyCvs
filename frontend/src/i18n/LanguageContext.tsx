import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Lang } from '../types';
import { translations, type Dict } from './translations';

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
}

const noop = () => undefined;

const LanguageContext = createContext<LanguageContextValue>({ lang: 'es', setLang: noop, t: translations.es });

export function LanguageProvider({
  lang = 'es',
  setLang = noop,
  children,
}: {
  lang?: Lang;
  setLang?: (l: Lang) => void;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ lang, setLang, t: translations[lang] }), [lang, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
