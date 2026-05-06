import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, ShoppingCart, Trash2, Sparkles, CheckCircle2, Search, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCart } from '@/hooks/useCart';
import { motion, AnimatePresence } from 'framer-motion';
import { getTranslation, useLanguage } from '@/lib/i18n';

export default function ScanLog() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const lang = useLanguage();
  const t = getTranslation(lang);

  const [scanLog, setScanLog] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ayd_scan_log') || '[]'); } catch { return []; }
  });
  const [adding, setAdding] = useState({});
  const [added, setAdded] = useState({});
  const [search, setSearch] = useState('');

  const filtered = useMemo(() =>
    search.trim()
      ? scanLog.filter(e => e.productName?.toLowerCase().includes(search.toLowerCase()))
      : scanLog,
    [scanLog, search]
  );

  const handleAddToCart = async (entry) => {
    if (adding[entry.id] || added[entry.id]) return;
    setAdding(prev => ({ ...prev, [entry.id]: true }));
    try {
      const products = await base44.entities.Product.filter({ id: entry.productId });
      if (products[0]) {
        await addItem(products[0], 1);
        setAdded(prev => ({ ...prev, [entry.id]: true }));
        setTimeout(() => setAdded(prev => ({ ...prev, [entry.id]: false })), 2000);
      }
    } finally {
      setAdding(prev => ({ ...prev, [entry.id]: false }));
    }
  };

  const clearLog = () => {
    localStorage.removeItem('ayd_scan_log');
    setScanLog([]);
  };

  const removeEntry = (id) => {
    const updated = scanLog.filter(e => e.id !== id);
    localStorage.setItem('ayd_scan_log', JSON.stringify(updated));
    setScanLog(updated);
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-bold text-xl text-foreground">{t.recentScans}</h1>
            <p className="text-xs text-muted-foreground">{scanLog.length} item{scanLog.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        {scanLog.length > 0 && (
          <button onClick={clearLog} className="text-xs text-destructive font-semibold px-3 py-1.5 rounded-xl border border-destructive/20 hover:bg-destructive/5">
            Clear All
          </button>
        )}
      </div>

      {/* Search bar */}
      {scanLog.length > 0 && (
        <div className="px-4 mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search scanned products..."
              className="w-full pl-9 pr-9 py-2.5 bg-card border border-border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            )}
          </div>
          {search && (
            <p className="text-[10px] text-muted-foreground mt-1.5 px-1">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
            </p>
          )}
        </div>
      )}

      <div className="px-4 mt-2">
        {scanLog.length === 0 ? (
          <div className="py-16 text-center">
            <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-semibold text-foreground">No scan history yet</p>
            <p className="text-muted-foreground text-sm mt-1 mb-4">Scanned products will appear here</p>
            <button onClick={() => navigate('/scanner')} className="bg-forest text-white font-bold px-6 py-3 rounded-2xl text-sm">
              Open Scanner
            </button>
          </div>
        ) : (
          <>
          {filtered.length === 0 && search && (
            <div className="py-10 text-center">
              <Search className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground">No matches</p>
              <p className="text-xs text-muted-foreground mt-1">Try a different search term</p>
            </div>
          )}
          <AnimatePresence>
            {filtered.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ delay: i * 0.04 }}
                className="bg-card rounded-2xl border border-border p-3 mb-2.5 flex items-center gap-3 shadow-card"
              >
                {/* Image */}
                <div className="w-12 h-12 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                  {entry.productImage
                    ? <img src={entry.productImage} alt={entry.productName} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xl">🌿</div>}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground line-clamp-1">{entry.productName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(entry.scannedAt).toLocaleDateString()} · {new Date(entry.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {entry.isInStack && (
                      <span className="flex items-center gap-0.5 text-[9px] font-bold text-forest bg-forest/10 px-1.5 py-0.5 rounded-full">
                        <Sparkles className="w-2.5 h-2.5" /> {t.inStack}
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-forest text-sm mt-0.5">${entry.price?.toFixed(2)}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleAddToCart(entry)}
                    disabled={adding[entry.id]}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                      added[entry.id]
                        ? 'bg-green-500 text-white'
                        : 'bg-forest text-white hover:bg-forest-light'
                    }`}
                  >
                    {added[entry.id]
                      ? <><CheckCircle2 className="w-3 h-3" /> {t.addedToCart}</>
                      : <><ShoppingCart className="w-3 h-3" /> Add</>
                    }
                  </button>
                  <button
                    onClick={() => removeEntry(entry.id)}
                    className="p-1.5 rounded-xl border border-border hover:bg-secondary text-muted-foreground"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}