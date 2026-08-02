import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Sparkles, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { useT } from '@/lib/i18n';

// Maps user goals to product categories
const GOAL_TO_CATEGORY = {
  'Energy': 'Energy',
  'Stress Relief': 'Stress Relief',
  'Better Sleep': 'Sleep',
  'Immunity Boost': 'Immunity',
  'Heart Health': 'Heart Health',
  'Weight Management': 'General Wellness',
  'Mental Clarity': 'Energy',
  'Muscle Recovery': 'General Wellness',
  'Prostate Health': 'Prostate',
  'Anti-Aging': 'Antioxidant',
};

export default function RecommendedForYou({ goals = [] }) {
  const t = useT();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!goals.length) { setLoading(false); return; }
    const categories = [...new Set(goals.map(g => GOAL_TO_CATEGORY[g]).filter(Boolean))];
    const firstTwo = categories.slice(0, 2);

    Promise.all(
      firstTwo.map(cat => base44.entities.Product.filter({ category: cat }, '-rating', 3))
    ).then(results => {
      const merged = results.flat();
      const seen = new Set();
      const unique = merged.filter(p => { if (seen.has(p.id)) return false; seen.add(p.id); return true; });
      setProducts(unique.slice(0, 4));
      setLoading(false);
    });
  }, [goals.join(',')]);

  if (!goals.length || (!loading && products.length === 0)) return null;

  return (
    <div className="px-4 mt-5 mb-2">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-gold/15 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
          </div>
          <div>
            <h2 className="font-bold text-foreground text-base">{t.recTitle}</h2>
            <p className="text-[10px] text-muted-foreground">{t.recSub}</p>
          </div>
        </div>
        <Link to="/profile/quiz" className="text-xs text-forest font-semibold flex items-center gap-0.5">
          {t.recEditGoals} <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Goal tags */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {goals.slice(0, 4).map(g => (
          <span key={g} className="text-[10px] font-semibold px-2.5 py-1 bg-sage-light text-forest rounded-full">
            {g}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {loading
          ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
          : products.map(p => <ProductCard key={p.id} product={p} />)
        }
      </div>
    </div>
  );
}