import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Loader2, X, Plus, Check } from 'lucide-react';

import { base44 } from '@/api/base44Client';
import { useCart } from '@/hooks/useCart';
import { useT, useLanguage, localizedField, categoryLabel } from '@/lib/i18n';

const SESSION_KEY = 'ayd_assistant_chat';

export default function AIAssistant() {
  const t = useT();
  const lang = useLanguage();
  const { addItem } = useCart();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]'); } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [productCache, setProductCache] = useState({});
  const [adding, setAdding] = useState({});
  const [added, setAdded] = useState({});
  const scrollRef = useRef(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: 'assistant', content: t.assistantWelcome, products: [] }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-20))); } catch {}
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading, open]);

  const resolveProducts = useCallback(async (ids) => {
    const missing = ids.filter(id => !productCache[id]);
    if (missing.length) {
      try {
        const found = await base44.entities.Product.filter({ id: { $in: missing } });
        setProductCache(prev => {
          const next = { ...prev };
          found.forEach(p => { next[p.id] = p; });
          return next;
        });
      } catch { /* ignore */ }
    }
  }, [productCache]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const history = messages.map(m => ({ role: m.role, content: m.content }));
    const userMsg = { role: 'user', content: text, products: [] };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await base44.functions.invoke('assistantChat', {
        message: text,
        language: lang,
        history,
      });
      const data = res.data || {};
      const ids = Array.isArray(data.suggestedProductIds) ? data.suggestedProductIds : [];
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply || t.assistantError, products: ids }]);
      if (ids.length) resolveProducts(ids);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: t.assistantError, products: [] }]);
    }
    setLoading(false);
  };

  const handleAdd = async (p) => {
    if (adding[p.id] || added[p.id]) return;
    setAdding(a => ({ ...a, [p.id]: true }));
    try {
      await addItem(p, 1);
      setAdded(a => ({ ...a, [p.id]: true }));
      setTimeout(() => setAdded(a => ({ ...a, [p.id]: false })), 2000);
    } finally {
      setAdding(a => ({ ...a, [p.id]: false }));
    }
  };

  const clearChat = () => setMessages([{ role: 'assistant', content: t.assistantWelcome, products: [] }]);

  return (
    <>
      {/* Floating action button — above the bottom tab bar, respects safe area */}
      <button
        onClick={() => setOpen(true)}
        aria-label={t.assistantFab}
        className="fixed right-4 z-40 w-14 h-14 rounded-full bg-forest text-white shadow-forest flex items-center justify-center active:scale-95 transition-transform"
        style={{ bottom: 'calc(env(safe-area-inset-bottom) + 78px)' }}
      >
        <Sparkles className="w-6 h-6" strokeWidth={1.8} />
        <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-gold ring-2 ring-forest" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[80vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl bg-background animate-scale-in"
        >
          {/* Compact header with inline disclaimer */}
          <div className="px-4 pt-3 pb-2.5 bg-forest text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-gold" />
                </div>
                <span className="text-white text-sm font-bold truncate">{t.assistantTitle}</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center flex-shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
            <p className="text-[9px] leading-snug text-white/60 mt-1.5 pr-4 line-clamp-2">{t.assistantDisclaimer}</p>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2 bg-background scroll-touch">
            {messages.map((m, i) => (
              <div key={i} className="space-y-1.5">
                <div className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[13px] whitespace-pre-wrap leading-snug ${
                    m.role === 'user' ? 'bg-forest text-white rounded-br-md' : 'bg-card border border-border text-foreground rounded-bl-md'
                  }`}>
                    {m.content}
                  </div>
                </div>
                {m.role === 'assistant' && m.products?.length > 0 && (
                  <div className="space-y-1.5">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide px-1">{t.suggestedTitle}</p>
                  {m.products.map(pid => {
                    const p = productCache[pid];
                    if (!p) return null;
                    const name = localizedField(p, 'name', lang);
                    return (
                      <div key={pid} className="bg-card border border-border rounded-xl p-2 flex items-center gap-2.5 shadow-card">
                          <Link to={`/product/${p.id}`} onClick={() => setOpen(false)} className="w-12 h-12 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                            {p.imageURL ? <img src={p.imageURL} alt={name} className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                          </Link>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-muted-foreground uppercase">{categoryLabel(lang, p.category)}</p>
                            <p className="text-xs font-semibold text-foreground line-clamp-1">{name}</p>
                            <p className="text-xs font-bold text-forest">${(p.salePrice || p.price)?.toFixed(2)}</p>
                          </div>
                          <button
                            onClick={() => handleAdd(p)}
                            disabled={!!adding[p.id]}
                            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex-shrink-0 ${
                              added[p.id] ? 'bg-green-500 text-white' : 'bg-forest text-white'
                            }`}
                          >
                            {added[p.id] ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            {added[p.id] ? t.added : t.addToCartShort}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border rounded-2xl rounded-bl-md px-3.5 py-2.5 flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-forest" />
                  <span className="text-xs text-muted-foreground">{t.assistantThinking}</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="px-3 pt-1.5 pb-3 border-t border-border bg-background">
            <div className="flex gap-2 items-center">
              {messages.length > 1 && (
                <button onClick={clearChat} className="text-[10px] text-muted-foreground hover:text-forest underline flex-shrink-0">{lang === 'en' ? 'Limpiar' : 'Limpiar'}</button>
              )}
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                rows={1}
                placeholder={t.assistantPlaceholder}
                className="flex-1 resize-none max-h-24 px-3 py-2 bg-card border border-border rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
              <button
                onClick={send}
                disabled={loading || !input.trim()}
                className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center disabled:opacity-50 flex-shrink-0"
                aria-label={t.assistantSend}
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
        </div>
      )}
    </>
  );
}