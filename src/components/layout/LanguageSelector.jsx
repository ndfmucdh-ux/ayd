import { useContext } from 'react';
import { Globe, Check } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { LANGUAGES, LanguageContext, useLanguage } from '@/lib/i18n';

// Portaled Radix Popover → renders to <body>, so the sticky header's overflow-hidden
// can never clip it. Sits above the header (portal + high stacking context).
export default function LanguageSelector() {
  const lang = useLanguage();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-1 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors min-h-touch"
          aria-label="Select language"
        >
          <Globe className="w-4 h-4 text-white/80" strokeWidth={1.8} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={6}
        className="w-44 p-1.5 rounded-2xl border border-border bg-popover shadow-card-hover z-[100]"
      >
        {LANGUAGES.map(l => (
          <LangOption key={l.code} code={l.code} label={l.label} active={lang === l.code} />
        ))}
      </PopoverContent>
    </Popover>
  );
}

function LangOption({ code, label, active }) {
  const { setLang } = useContext(LanguageContext);
  return (
    <button
      onClick={() => setLang(code)}
      className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-xl transition-colors text-left min-h-touch ${
        active ? 'font-bold text-forest bg-sage-light' : 'text-foreground hover:bg-secondary'
      }`}
    >
      <span>{label}</span>
      {active && <Check className="ml-auto w-4 h-4 text-forest" strokeWidth={3} />}
    </button>
  );
}