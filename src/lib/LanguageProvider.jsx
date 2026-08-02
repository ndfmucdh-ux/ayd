import { useState, useCallback, useEffect } from 'react';
import { LanguageContext, getTranslation, DEFAULT_LANG } from '@/lib/i18n';

// Wraps the app; persists lang to localStorage (ES-primary default), updates <html lang>,
// and re-renders every consumer instantly on change (no reload).
export default function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem('ayd_lang') || DEFAULT_LANG; } catch { return DEFAULT_LANG; }
  });

  useEffect(() => {
    try { localStorage.setItem('ayd_lang', lang); } catch {}
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l) => {
    if (l && l !== lang) setLangState(l);
  }, [lang]);

  const t = getTranslation(lang);
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}