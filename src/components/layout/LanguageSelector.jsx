import { useState } from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGES, useLanguage, setLanguage } from '@/lib/i18n';
import { AnimatePresence, motion } from 'framer-motion';

export default function LanguageSelector() {
  const current = useLanguage();
  const [open, setOpen] = useState(false);
  const currentLang = LANGUAGES.find(l => l.code === current) || LANGUAGES[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        aria-label="Select language"
      >
        <span className="text-sm">{currentLang.flag}</span>
        <Globe className="w-3.5 h-3.5 text-white/70" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 z-50 bg-white rounded-2xl shadow-card-hover border border-border overflow-hidden min-w-[140px]"
            >
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { setLanguage(lang.code); setOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-sage-light transition-colors text-left ${
                    current === lang.code ? 'font-bold text-forest bg-sage-light' : 'text-foreground'
                  }`}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.label}</span>
                  {current === lang.code && <span className="ml-auto text-forest text-xs">✓</span>}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}