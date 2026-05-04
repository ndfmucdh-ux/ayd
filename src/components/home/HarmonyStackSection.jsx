import { useState, useEffect } from 'react';
import { Sparkles, ChevronRight, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCart } from '@/hooks/useCart';
import { Link } from 'react-router-dom';

export default function HarmonyStackSection({ profile }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addItem } = useCart();
  const stack = profile?.harmonyStack || [];

  useEffect(() => {
    if (stack.length === 0) return;
    setLoading(true);
    const loadProducts = async () => {
      const names = stack.map(s => s.productName);
      const all = await base44.entities.Product.list('-isBestSeller', 50);
      const matched = all.filter(p => names.some(n => p.name.toLowerCase().includes(n.toLowerCase().split(' ')[0])));
      setProducts(matched.slice(0, 4));
      setLoading(false);
    };
    loadProducts().catch(() => setLoading(false));
  }, [stack]);

  if (stack.length === 0) return null;

  return (
    <div className="px-4 mt-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold" />
          <h2 className="font-bold text-foreground text-base">Your Harmony Stack</h2>
        </div>
        <Link to="/profile" className="text-[11px] font-semibold text-forest flex items-center gap-0.5">
          Edit <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="bg-gradient-to-br from-gold-light to-cream rounded-2xl p-3 border border-gold/20">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {loading
            ? Array(3).fill(0).map((_, i) => (
              <div key={i} className="flex-shrink-0 w-28 h-36 bg-white/60 rounded-xl shimmer" />
            ))
            : stack.slice(0, 4).map((item, idx) => {
              const prod = products.find(p => p.name.toLowerCase().includes(item.productName?.toLowerCase().split(' ')[0]));
              return (
                <div key={idx} className="flex-shrink-0 w-28 bg-white rounded-xl p-2.5 shadow-sm">
                  <div className="w-full aspect-square bg-sage-light rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                    {prod?.imageURL ? (
                      <img src={prod.imageURL} alt={prod.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">🌿</span>
                    )}
                  </div>
                  <p className="text-[10px] font-semibold text-forest leading-tight line-clamp-2">{item.productName}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 line-clamp-2">{item.reason}</p>
                  {prod && (
                    <button
                      onClick={() => addItem(prod, 1)}
                      className="mt-1.5 w-full bg-forest text-white text-[9px] font-bold py-1 rounded-lg flex items-center justify-center gap-1"
                    >
                      <Plus className="w-2.5 h-2.5" /> Add
                    </button>
                  )}
                </div>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}