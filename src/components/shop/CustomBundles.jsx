import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Layers, ShoppingCart, Heart, ChevronRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { motion, AnimatePresence } from 'framer-motion';

const GOAL_BUNDLES = {
  'Energy': {
    label: 'Energy Boost Bundle',
    emoji: '⚡',
    categories: ['Energy', 'General Wellness'],
    tip: 'Power up your mornings with this synergistic stack.',
  },
  'Stress Relief': {
    label: 'Calm & Focus Bundle',
    emoji: '🧘',
    categories: ['Stress Relief', 'Sleep'],
    tip: 'Wind down and sharpen your mind.',
  },
  'Better Sleep': {
    label: 'Deep Sleep Bundle',
    emoji: '🌙',
    categories: ['Sleep', 'Stress Relief'],
    tip: 'Support restorative sleep naturally.',
  },
  'Immunity Boost': {
    label: 'Immunity Shield Bundle',
    emoji: '🛡️',
    categories: ['Immunity', 'Antioxidant'],
    tip: 'Keep your defenses strong all year.',
  },
  'Heart Health': {
    label: 'Heart & Vitality Bundle',
    emoji: '❤️',
    categories: ['Heart Health', 'General Wellness'],
    tip: 'Support cardiovascular wellness daily.',
  },
  'Prostate Health': {
    label: "Men's Wellness Bundle",
    emoji: '🌿',
    categories: ['Prostate', 'General Wellness'],
    tip: 'Targeted support for men\'s health.',
  },
};

const DEFAULT_BUNDLE = {
  label: 'Wellness Starter Bundle',
  emoji: '🌱',
  categories: ['General Wellness', 'Energy'],
  tip: 'A great all-around foundation for your health.',
};

export default function CustomBundles({ goals = [] }) {
  const { addItem } = useCart();
  const [bundles, setBundles] = useState([]);
  const [savedBundles, setSavedBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingBundle, setAddingBundle] = useState(null);
  const [savingBundle, setSavingBundle] = useState(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Load saved bundles from profile
        const user = await base44.auth.me();
        if (user) {
          const profiles = await base44.entities.UserProfile.filter({ userId: user.id });
          const saved = profiles[0]?.harmonyStack || [];
          setSavedBundles(saved.filter(s => s.isBundleSave));
        }

        // Build bundles based on goals
        const activeGoals = goals.length > 0 ? goals.slice(0, 3) : [];
        const bundleDefs = activeGoals.length > 0
          ? activeGoals.map(g => GOAL_BUNDLES[g] || DEFAULT_BUNDLE)
          : [DEFAULT_BUNDLE];

        // Fetch products for each bundle
        const built = await Promise.all(bundleDefs.map(async (def) => {
          const products = [];
          for (const cat of def.categories) {
            const prods = await base44.entities.Product.filter({ category: cat }, '-isBestSeller', 2);
            products.push(...prods.slice(0, 2));
          }
          const unique = products.filter((p, i, a) => a.findIndex(x => x.id === p.id) === i).slice(0, 3);
          const total = unique.reduce((s, p) => s + (p.salePrice || p.price), 0);
          return { ...def, products: unique, total };
        }));

        setBundles(built.filter(b => b.products.length > 0));
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    load();
  }, [goals]);

  const handleAddBundle = async (bundle) => {
    setAddingBundle(bundle.label);
    for (const product of bundle.products) {
      await addItem(product, 1);
    }
    setAddingBundle(null);
  };

  const handleSaveBundle = async (bundle) => {
    setSavingBundle(bundle.label);
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ userId: user.id });
      if (!profiles[0]) return;
      const existing = profiles[0].harmonyStack || [];
      const bundleEntry = {
        isBundleSave: true,
        label: bundle.label,
        emoji: bundle.emoji,
        productIds: bundle.products.map(p => p.id),
        savedAt: new Date().toISOString(),
      };
      const updated = [...existing.filter(s => s.label !== bundle.label), bundleEntry];
      await base44.entities.UserProfile.update(profiles[0].id, { harmonyStack: updated });
      setSavedBundles(prev => [...prev.filter(s => s.label !== bundle.label), bundleEntry]);
    } catch (e) {
      console.error(e);
    }
    setSavingBundle(null);
  };

  if (loading) return (
    <div className="px-4 mt-4">
      <div className="shimmer h-40 rounded-2xl" />
    </div>
  );

  if (bundles.length === 0) return null;

  return (
    <div className="px-4 mt-4">
      <div className="flex items-center gap-2 mb-3">
        <Layers className="w-4 h-4 text-forest" />
        <h2 className="font-bold text-base text-foreground">Custom Bundles</h2>
        <span className="text-[10px] bg-forest/10 text-forest font-bold px-2 py-0.5 rounded-full">For You</span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">Curated combos based on your health goals</p>

      <div className="space-y-3">
        {bundles.map((bundle, i) => {
          const isExpanded = expanded === bundle.label;
          const isSaved = savedBundles.some(s => s.label === bundle.label);
          return (
            <motion.div
              key={bundle.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : bundle.label)}
                className="w-full flex items-center gap-3 p-3.5 text-left"
              >
                <span className="text-2xl">{bundle.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-foreground">{bundle.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{bundle.products.length} products · ${bundle.total.toFixed(2)} total</p>
                </div>
                <div className="flex items-center gap-2">
                  {isSaved && <span className="text-[9px] font-bold text-forest bg-forest/10 px-1.5 py-0.5 rounded-full">Saved</span>}
                  <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3.5 pb-3.5 space-y-2">
                      <p className="text-xs text-muted-foreground italic mb-2">💡 {bundle.tip}</p>
                      {bundle.products.map(product => (
                        <div key={product.id} className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                            {product.imageURL
                              ? <img src={product.imageURL} alt={product.name} className="w-full h-full object-cover" />
                              : <div className="w-full h-full flex items-center justify-center text-sm">🌿</div>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate">{product.name}</p>
                            <p className="text-[10px] text-muted-foreground">{product.category}</p>
                          </div>
                          <p className="text-xs font-bold text-forest">${(product.salePrice || product.price).toFixed(2)}</p>
                        </div>
                      ))}

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleAddBundle(bundle)}
                          disabled={addingBundle === bundle.label}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-forest text-white text-xs font-bold py-2.5 rounded-xl"
                        >
                          {addingBundle === bundle.label
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <ShoppingCart className="w-3.5 h-3.5" />}
                          Add All to Cart
                        </button>
                        <button
                          onClick={() => handleSaveBundle(bundle)}
                          disabled={savingBundle === bundle.label || isSaved}
                          className={`px-3.5 flex items-center justify-center rounded-xl border transition-colors ${isSaved ? 'border-forest/30 bg-forest/5 text-forest' : 'border-border text-muted-foreground hover:border-forest/30'}`}
                        >
                          {savingBundle === bundle.label
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : isSaved
                              ? <CheckCircle2 className="w-3.5 h-3.5" />
                              : <Heart className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}