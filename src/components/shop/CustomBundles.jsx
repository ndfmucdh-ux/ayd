import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { ShoppingCart, Heart, ChevronRight, Loader2, CheckCircle2, Leaf } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { motion, AnimatePresence } from 'framer-motion';
import { useT, useLanguage, localizedField, categoryLabel, fmt } from '@/lib/i18n';

// goal key → label/tip translation keys + emoji + categories
const GOAL_BUNDLES = {
  'Energy': { labelKey: 'bundleEnergyLabel', tipKey: 'bundleEnergyTip', emoji: '⚡', categories: ['Energy', 'General Wellness'] },
  'Stress Relief': { labelKey: 'bundleStressLabel', tipKey: 'bundleStressTip', emoji: '🧘', categories: ['Stress Relief', 'Sleep'] },
  'Better Sleep': { labelKey: 'bundleSleepLabel', tipKey: 'bundleSleepTip', emoji: '🌙', categories: ['Sleep', 'Stress Relief'] },
  'Immunity Boost': { labelKey: 'bundleImmunityLabel', tipKey: 'bundleImmunityTip', emoji: '🛡️', categories: ['Immunity', 'Antioxidant'] },
  'Heart Health': { labelKey: 'bundleHeartLabel', tipKey: 'bundleHeartTip', emoji: '❤️', categories: ['Heart Health', 'General Wellness'] },
  'Prostate Health': { labelKey: 'bundleProstateLabel', tipKey: 'bundleProstateTip', emoji: '🌿', categories: ['Prostate', 'General Wellness'] },
};

const DEFAULT_BUNDLE = { labelKey: 'bundleDefaultLabel', tipKey: 'bundleDefaultTip', emoji: '🌱', categories: ['General Wellness', 'Energy'] };

export default function CustomBundles({ goals = [] }) {
  const t = useT();
  const lang = useLanguage();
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
        const user = await base44.auth.me().catch(() => null);
        if (user) {
          const profiles = await base44.entities.UserProfile.filter({ userId: user.id });
          const saved = profiles[0]?.harmonyStack || [];
          setSavedBundles(saved.filter(s => s.isBundleSave));
        }

        const activeGoals = goals.length > 0 ? goals.slice(0, 3) : [];
        const bundleDefs = activeGoals.length > 0
          ? activeGoals.map(g => GOAL_BUNDLES[g] || DEFAULT_BUNDLE)
          : [DEFAULT_BUNDLE];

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
    setAddingBundle(bundle.labelKey);
    for (const product of bundle.products) {
      await addItem(product, 1);
    }
    setAddingBundle(null);
  };

  const handleSaveBundle = async (bundle) => {
    setSavingBundle(bundle.labelKey);
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ userId: user.id });
      if (!profiles[0]) return;
      const existing = profiles[0].harmonyStack || [];
      const bundleEntry = {
        isBundleSave: true,
        label: t[bundle.labelKey],
        emoji: bundle.emoji,
        productIds: bundle.products.map(p => p.id),
        savedAt: new Date().toISOString(),
      };
      const updated = [...existing.filter(s => s.label !== t[bundle.labelKey]), bundleEntry];
      await base44.entities.UserProfile.update(profiles[0].id, { harmonyStack: updated });
      setSavedBundles(prev => [...prev.filter(s => s.label !== t[bundle.labelKey]), bundleEntry]);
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
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] bg-forest/10 text-forest font-bold px-2 py-0.5 rounded-full">{t.cbForYou}</span>
      </div>
      <h2 className="font-bold text-base text-foreground">{t.cbTitle}</h2>
      <p className="text-xs text-muted-foreground mb-3">{t.cbSub}</p>

      <div className="space-y-3">
        {bundles.map((bundle, i) => {
          const isExpanded = expanded === bundle.labelKey;
          const isSaved = savedBundles.some(s => s.label === t[bundle.labelKey]);
          return (
            <motion.div
              key={bundle.labelKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : bundle.labelKey)}
                className="w-full flex items-center gap-3 p-3.5 text-left"
              >
                <span className="text-2xl">{bundle.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-foreground">{t[bundle.labelKey]}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{fmt(t.cbProductsTotal, { n: bundle.products.length, v: bundle.total.toFixed(2) })}</p>
                </div>
                <div className="flex items-center gap-2">
                  {isSaved && <span className="text-[9px] font-bold text-forest bg-forest/10 px-1.5 py-0.5 rounded-full">{t.cbSaved}</span>}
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
                      <p className="text-xs text-muted-foreground italic mb-2">💡 {t[bundle.tipKey]}</p>
                      {bundle.products.map(product => {
                        const name = localizedField(product, 'name', lang);
                        return (
                          <div key={product.id} className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                              {product.imageURL
                                ? <img src={product.imageURL} alt={name} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center"><Leaf className="w-4 h-4 text-forest/40" /></div>}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-foreground truncate">{name}</p>
                              <p className="text-[10px] text-muted-foreground">{categoryLabel(lang, product.category)}</p>
                            </div>
                            <p className="text-xs font-bold text-forest">${(product.salePrice || product.price).toFixed(2)}</p>
                          </div>
                        );
                      })}

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleAddBundle(bundle)}
                          disabled={addingBundle === bundle.labelKey}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-forest text-white text-xs font-bold py-2.5 rounded-xl"
                        >
                          {addingBundle === bundle.labelKey
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <ShoppingCart className="w-3.5 h-3.5" />}
                          {t.cbAddAll}
                        </button>
                        <button
                          onClick={() => handleSaveBundle(bundle)}
                          disabled={savingBundle === bundle.labelKey || isSaved}
                          className={`px-3.5 flex items-center justify-center rounded-xl border transition-colors ${isSaved ? 'border-forest/30 bg-forest/5 text-forest' : 'border-border text-muted-foreground hover:border-forest/30'}`}
                        >
                          {savingBundle === bundle.labelKey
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