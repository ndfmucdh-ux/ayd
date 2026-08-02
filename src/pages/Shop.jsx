import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, SlidersHorizontal, Grid, List, X, Zap, Gift, Leaf } from 'lucide-react';
import ProductCard from '@/components/shop/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';
import RecommendedForYou from '@/components/shop/RecommendedForYou';
import CustomBundles from '@/components/shop/CustomBundles';
import SmartRefill from '@/components/shop/SmartRefill';
import BundleCreator from '@/components/shop/BundleCreator';
import AIAssistant from '@/components/assistant/AIAssistant';
import { motion, AnimatePresence } from 'framer-motion';
import { useT, useLanguage, CATEGORIES, categoryLabel, fmt } from '@/lib/i18n';

const SORT_OPTIONS = [
  { value: '-isBestSeller', labelKey: 'sortBestSellers' },
  { value: '-created_date', labelKey: 'sortNewest' },
  { value: 'price', labelKey: 'sortPriceLow' },
  { value: '-price', labelKey: 'sortPriceHigh' },
  { value: '-rating', labelKey: 'sortTopRated' },
];

const GOAL_CAT_MAP = {
  'Energy': 'Energy',
  'Stress Relief': 'Stress Relief',
  'Better Sleep': 'Sleep',
  'Immunity Boost': 'Immunity',
  'Heart Health': 'Heart Health',
  'Mental Clarity': 'Energy',
  'Muscle Recovery': 'General Wellness',
  'Prostate Health': 'Prostate',
  'Anti-Aging': 'Antioxidant',
  'Weight Management': 'General Wellness',
};

const DIETARY_FILTERS = [
  { value: 'Vegan', labelKey: 'dietVegan' },
  { value: 'Gluten-Free', labelKey: 'dietGlutenFree' },
  { value: 'Non-GMO', labelKey: 'dietNonGmo' },
  { value: 'Dairy-Free', labelKey: 'dietDairyFree' },
  { value: 'Soy-Free', labelKey: 'dietSoyFree' },
];

export default function Shop() {
  const t = useT();
  const lang = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sort, setSort] = useState('-isBestSeller');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [priceMax, setPriceMax] = useState(100);
  const [userGoals, setUserGoals] = useState([]);
  const [userDietaryRestrictions, setUserDietaryRestrictions] = useState([]);
  const [userId, setUserId] = useState(null);
  const [activeGoalFilter, setActiveGoalFilter] = useState('');
  const [activeDietFilter, setActiveDietFilter] = useState('');
  const [shopTab, setShopTab] = useState('browse');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat) setActiveCategory(cat);
    base44.auth.me().then(user => {
      if (user) {
        setUserId(user.id);
        base44.entities.UserProfile.filter({ userId: user.id }).then(profiles => {
          if (profiles[0]?.goals) setUserGoals(profiles[0].goals);
          if (profiles[0]?.dietaryRestrictions) setUserDietaryRestrictions(profiles[0].dietaryRestrictions);
        });
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const filter = activeCategory !== 'All' ? { category: activeCategory } : {};
      const prods = await base44.entities.Product.filter(filter, sort, 50);
      setProducts(prods);
      setLoading(false);
    };
    load();
  }, [activeCategory, sort]);

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    const matchesSearch = !q || p.name.toLowerCase().includes(q) ||
      p.benefits?.some(b => b.toLowerCase().includes(q)) ||
      p.ingredients?.some(i => i.toLowerCase().includes(q));
    const matchesPrice = p.price <= priceMax;
    const matchesGoal = !activeGoalFilter ||
      p.category === GOAL_CAT_MAP[activeGoalFilter] ||
      p.benefits?.some(b => b.toLowerCase().includes(activeGoalFilter.toLowerCase().split(' ')[0]));
    const matchesDiet = !activeDietFilter || (() => {
      const text = `${p.name} ${(p.ingredients || []).join(' ')} ${p.description || ''} ${(p.benefits || []).join(' ')}`.toLowerCase();
      return text.includes(activeDietFilter.toLowerCase());
    })();
    return matchesSearch && matchesPrice && matchesGoal && matchesDiet;
  });

  const goalChips = userGoals.slice(0, 5);
  const dietChips = [...new Set([...userDietaryRestrictions, ...DIETARY_FILTERS.map(d => d.value)])].slice(0, 5);

  const TABS = [
    { id: 'browse', label: t.shopBrowse, icon: null },
    { id: 'refill', label: t.shopSmartRefill, icon: Zap },
    { id: 'bundles', label: t.shopBuildBundle, icon: Gift },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Tab bar */}
      <div className="px-4 pt-3 flex gap-1.5">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setShopTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold transition-all ${shopTab === tab.id ? 'bg-forest text-white shadow-sm' : 'bg-card border border-border text-muted-foreground'}`}
          >
            {tab.icon && <tab.icon className="w-4 h-4" strokeWidth={1.8} />}
            {tab.label}
          </button>
        ))}
      </div>

      {shopTab === 'refill' && <SmartRefill userId={userId} />}
      {shopTab === 'bundles' && <BundleCreator />}

      {shopTab === 'browse' && (
        <>
          {/* Search + Controls */}
          <div className="px-4 pt-3 pb-2 sticky top-[57px] z-30 bg-background/95 backdrop-blur-sm">
            <div className="flex gap-2 mb-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={t.searchProducts}
                  className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 placeholder:text-muted-foreground/60"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
              <button onClick={() => setShowFilters(!showFilters)}
                className={`p-2.5 rounded-xl border transition-colors ${showFilters ? 'bg-forest text-white border-forest' : 'bg-card border-border text-foreground'}`}>
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              <button onClick={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')}
                className="p-2.5 rounded-xl bg-card border border-border text-foreground">
                {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
              </button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-3">
                  <div className="bg-card border border-border rounded-2xl p-3 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{t.sortBy}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {SORT_OPTIONS.map(opt => (
                          <button key={opt.value} onClick={() => setSort(opt.value)}
                            className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${sort === opt.value ? 'bg-forest text-white' : 'bg-secondary text-secondary-foreground'}`}>
                            {t[opt.labelKey]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{fmt(t.maxPrice, { v: priceMax })}</p>
                      <input type="range" min={10} max={100} step={5} value={priceMax} onChange={e => setPriceMax(+e.target.value)} className="w-full accent-forest" />
                    </div>
                    {goalChips.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{t.myHealthGoals}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {goalChips.map(goal => (
                            <button key={goal} onClick={() => setActiveGoalFilter(activeGoalFilter === goal ? '' : goal)}
                              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${activeGoalFilter === goal ? 'bg-forest text-white' : 'bg-secondary text-secondary-foreground'}`}>
                              {goal}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{t.dietary}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {dietChips.map(diet => {
                          const opt = DIETARY_FILTERS.find(d => d.value === diet);
                          const label = opt ? t[opt.labelKey] : diet;
                          return (
                            <button key={diet} onClick={() => setActiveDietFilter(activeDietFilter === diet ? '' : diet)}
                              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${activeDietFilter === diet ? 'bg-forest text-white' : 'bg-secondary text-secondary-foreground'}`}>
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {(activeGoalFilter || activeDietFilter) && (
              <div className="flex gap-1.5 mb-2 flex-wrap">
                {activeGoalFilter && (
                  <span className="flex items-center gap-1 bg-forest text-white text-[10px] font-bold px-2 py-1 rounded-full">
                    {activeGoalFilter}
                    <button onClick={() => setActiveGoalFilter('')}><X className="w-2.5 h-2.5" /></button>
                  </span>
                )}
                {activeDietFilter && (
                  <span className="flex items-center gap-1 bg-forest text-white text-[10px] font-bold px-2 py-1 rounded-full">
                    {activeDietFilter}
                    <button onClick={() => setActiveDietFilter('')}><X className="w-2.5 h-2.5" /></button>
                  </span>
                )}
              </div>
            )}

            {/* Category tabs (stable value + translated label) */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none pr-4 scroll-touch">
              {CATEGORIES.map(cat => (
                <button key={cat.value} onClick={() => setActiveCategory(cat.value)}
                  className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                    activeCategory === cat.value ? 'bg-forest text-white shadow-forest/20 shadow-md' : 'bg-card text-muted-foreground border border-border hover:border-forest/40'
                  }`}>
                  {categoryLabel(lang, cat.value)}
                </button>
              ))}
            </div>
          </div>

          {activeCategory === 'All' && !search && userGoals.length > 0 && <RecommendedForYou goals={userGoals} />}
          {activeCategory === 'All' && !search && <CustomBundles goals={userGoals} />}

          <div className="px-4 py-2">
            <p className="text-xs text-muted-foreground">
              {fmt(t.productsCount, { n: filtered.length, s: filtered.length !== 1 ? (lang === 'es' ? 's' : 's') : '' })}
            </p>
          </div>

          <div className={`px-4 pb-6 ${viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'flex flex-col gap-3'}`}>
            {loading
              ? Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : filtered.map(p => <ProductCard key={p.id} product={p} />)}
            {!loading && filtered.length === 0 && (
              <div className="col-span-2 py-16 text-center">
                <Leaf className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="font-semibold text-foreground">{t.noProducts}</p>
                <p className="text-muted-foreground text-sm mt-1">{t.noProductsSub}</p>
              </div>
            )}
          </div>
        </>
      )}

      <AIAssistant />
    </div>
  );
}