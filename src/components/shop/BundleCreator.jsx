import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { ShoppingCart, Plus, Minus, Layers, Tag, Loader2, CheckCircle2, X, Leaf, PackageOpen } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { motion, AnimatePresence } from 'framer-motion';

const BUNDLE_DISCOUNT = 0.12; // 12% off for 3+ items
const MIN_BUNDLE_SIZE = 3;

export default function BundleCreator() {
  const { addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [done, setDone] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    base44.entities.Product.list('-isBestSeller', 40)
      .then(prods => { setProducts(prods); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const toggle = (product) => {
    setSelected(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) return prev.filter(p => p.id !== product.id);
      return [...prev, product];
    });
    setDone(false);
  };

  const isSelected = (id) => selected.some(p => p.id === id);

  const subtotal = selected.reduce((s, p) => s + (p.salePrice || p.price), 0);
  const hasDiscount = selected.length >= MIN_BUNDLE_SIZE;
  const discountAmt = hasDiscount ? subtotal * BUNDLE_DISCOUNT : 0;
  const total = subtotal - discountAmt;

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddBundle = async () => {
    if (selected.length === 0) return;
    setAdding(true);
    for (const product of selected) {
      await addItem(product, 1);
    }
    setAdding(false);
    setDone(true);
    setTimeout(() => { setSelected([]); setDone(false); }, 2000);
  };

  return (
    <div className="px-4 mt-6 pb-4">
      <div className="flex items-center gap-2 mb-1">
        <Layers className="w-4 h-4 text-forest" />
        <h2 className="font-bold text-base text-foreground">Build Your Bundle</h2>
        <span className="text-[9px] bg-gold/10 text-gold font-bold px-2 py-0.5 rounded-full">
          {MIN_BUNDLE_SIZE}+ items = {Math.round(BUNDLE_DISCOUNT * 100)}% off
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">Select {MIN_BUNDLE_SIZE} or more vitamins for your monthly wellness pack discount.</p>

      {/* Search */}
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Filter vitamins..."
        className="w-full px-3 py-2 bg-card border border-border rounded-xl text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-forest/30"
      />

      {/* Product grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-2">
          {[1,2,3,4].map(i => <div key={i} className="shimmer h-20 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <PackageOpen className="w-7 h-7 text-forest/40 mx-auto mb-2" />
          <p className="text-sm font-semibold text-foreground mb-1">No products found</p>
          <p className="text-xs text-muted-foreground">Try a different search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-0.5">
          {filtered.map(product => {
            const sel = isSelected(product.id);
            return (
              <button
                key={product.id}
                onClick={() => toggle(product)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all duration-150 ${
                  sel ? 'border-forest bg-forest/5 shadow-sm' : 'border-border bg-card hover:border-forest/30'
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-sage-light overflow-hidden flex-shrink-0">
                  {product.imageURL
                    ? <img src={product.imageURL} alt={product.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><Leaf className="w-4 h-4 text-forest/40" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-semibold text-foreground line-clamp-2 leading-snug">{product.name}</p>
                  <p className="text-[10px] font-bold text-forest">${(product.salePrice || product.price).toFixed(2)}</p>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${sel ? 'border-forest bg-forest' : 'border-border'}`}>
                  {sel && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected summary + checkout */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className={`mt-3 rounded-2xl border p-3 ${hasDiscount ? 'border-gold/30 bg-gold/5' : 'border-border bg-card'}`}
          >
            {/* Selected chips */}
            <div className="flex flex-wrap gap-1 mb-2">
              {selected.map(p => (
                <span key={p.id} className="flex items-center gap-1 bg-forest/10 text-forest text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  {p.name.split(' ').slice(0, 2).join(' ')}
                  <button onClick={() => toggle(p)}><X className="w-2.5 h-2.5" /></button>
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  {hasDiscount && <Tag className="w-3 h-3 text-gold" />}
                  <p className="text-xs font-bold text-foreground">
                    {selected.length} item{selected.length !== 1 ? 's' : ''}
                    {hasDiscount && <span className="text-gold ml-1">· {Math.round(BUNDLE_DISCOUNT * 100)}% off!</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  {hasDiscount && <p className="text-[10px] text-muted-foreground line-through">${subtotal.toFixed(2)}</p>}
                  <p className="text-sm font-bold text-forest">${total.toFixed(2)}</p>
                  {hasDiscount && <p className="text-[10px] font-bold text-gold">Save ${discountAmt.toFixed(2)}</p>}
                </div>
                {!hasDiscount && (
                  <p className="text-[10px] text-muted-foreground">Add {MIN_BUNDLE_SIZE - selected.length} more for {Math.round(BUNDLE_DISCOUNT * 100)}% off</p>
                )}
              </div>

              <button
                onClick={handleAddBundle}
                disabled={adding}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  done ? 'bg-green-500 text-white' : 'bg-forest text-white hover:bg-forest-light'
                }`}
              >
                {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> :
                 done ? <CheckCircle2 className="w-3.5 h-3.5" /> :
                 <ShoppingCart className="w-3.5 h-3.5" />}
                {done ? 'Added!' : 'Add Bundle'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}