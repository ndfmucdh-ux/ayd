import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ChevronRight, Sparkles, Star, RefreshCw, Leaf, ArrowRight, Zap } from 'lucide-react';
import ProductCard from '@/components/shop/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';
import HarmonyStackSection from '@/components/home/HarmonyStackSection';
import LoyaltyStreakWidget from '@/components/home/LoyaltyStreakWidget';
import WellnessDashboardWidget from '@/components/home/WellnessDashboardWidget';

const BANNERS = [
  {
    title: 'Spring Immunity\nBoost',
    subtitle: 'Moringa + Vitamin C blend for resilience',
    color: 'from-forest to-forest-light',
    emoji: '🌱',
    cta: 'Shop Immunity',
    filter: 'Immunity'
  },
  {
    title: 'Stress-Free\nSummer',
    subtitle: 'Ashwagandha 2100mg — clinically studied',
    color: 'from-[#2D5A4A] to-forest',
    emoji: '🧘',
    cta: 'Shop Stress Relief',
    filter: 'Stress Relief'
  },
  {
    title: 'Deep Restorative\nSleep',
    subtitle: 'Magnesium Complex for quality rest',
    color: 'from-[#1A3D5C] to-[#0D2B42]',
    emoji: '🌙',
    cta: 'Shop Sleep',
    filter: 'Sleep'
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [prods, usr] = await Promise.all([
          base44.entities.Product.filter({ isFeatured: true }, '-isBestSeller', 6),
          base44.auth.me().catch(() => null)
        ]);
        setProducts(prods);
        setUser(usr);
        if (usr) {
          const [profiles, subs] = await Promise.all([
            base44.entities.UserProfile.filter({ userId: usr.id }),
            base44.entities.Subscription.filter({ userId: usr.id }),
          ]);
          if (profiles.length > 0) setProfile(profiles[0]);
          setSubscriptions(subs);
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setBannerIdx(i => (i + 1) % BANNERS.length), 4000);
    return () => clearInterval(timer);
  }, []);

  const banner = BANNERS[bannerIdx];

  return (
    <div className="bg-background min-h-screen">
      {/* Hero Banner */}
      <div className="px-4 pt-4">
        <motion.div
          key={bannerIdx}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className={`relative rounded-3xl bg-gradient-to-br ${banner.color} overflow-hidden p-5 min-h-[180px] flex flex-col justify-between`}
        >
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-7xl opacity-20 select-none">{banner.emoji}</div>
          <div>
            <p className="text-white/60 text-xs font-medium uppercase tracking-widest mb-1">AYD Health</p>
            <h2 className="text-white font-bold text-2xl leading-tight whitespace-pre-line">{banner.title}</h2>
            <p className="text-white/75 text-sm mt-1.5 max-w-[65%]">{banner.subtitle}</p>
          </div>
          <Link
            to={`/shop?category=${banner.filter}`}
            className="self-start mt-3 flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors backdrop-blur-sm"
          >
            {banner.cta} <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {/* Dots */}
          <div className="absolute bottom-3 right-4 flex gap-1.5">
            {BANNERS.map((_, i) => (
              <button key={i} onClick={() => setBannerIdx(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${i === bannerIdx ? 'bg-white w-4' : 'bg-white/40'}`}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Categories */}
      <div className="px-4 mt-5">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {['Energy', 'Sleep', 'Immunity', 'Stress', 'Heart', 'Prostate'].map(cat => (
            <Link key={cat} to={`/shop?category=${cat}`}
              className="flex-shrink-0 px-3 py-1.5 rounded-full bg-sage-light text-forest text-xs font-semibold border border-border hover:bg-forest hover:text-white transition-colors"
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      {/* Loyalty Streak */}
      {user && <LoyaltyStreakWidget profile={profile} />}

      {/* Wellness Dashboard Widget */}
      {user && <WellnessDashboardWidget profile={profile} subscriptions={subscriptions} />}

      {/* Harmony Stack (AI) */}
      {user && profile?.quizCompleted && <HarmonyStackSection profile={profile} />}

      {/* Quiz CTA */}
      {user && !profile?.quizCompleted && (
        <div className="px-4 mt-5">
          <Link to="/profile/quiz">
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="bg-gradient-to-r from-gold to-[#E8B520] rounded-2xl p-4 flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Sparkles className="w-4 h-4 text-white" />
                  <span className="text-white font-bold text-sm">Discover Your Harmony Stack</span>
                </div>
                <p className="text-white/80 text-xs">Take a 2-min quiz for AI-personalized supplement recommendations</p>
              </div>
              <ChevronRight className="w-5 h-5 text-white flex-shrink-0" />
            </motion.div>
          </Link>
        </div>
      )}

      {/* Featured Products */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-bold text-foreground text-lg">Featured Products</h2>
            <p className="text-muted-foreground text-xs">Science-backed natural supplements</p>
          </div>
          <Link to="/shop" className="text-xs font-semibold text-forest flex items-center gap-1">
            View all <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {loading
            ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
            : products.map(p => <ProductCard key={p.id} product={p} />)
          }
        </div>
      </div>

      {/* Harmony with Nature */}
      <div className="px-4 mt-8 mb-6">
        <div className="bg-gradient-to-br from-sage-light to-cream rounded-3xl p-5 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <Leaf className="w-4 h-4 text-forest" />
            <span className="text-forest font-bold text-sm">Harmony with Nature</span>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed mb-3">
            "Every supplement we formulate begins with a question: what does nature already know? 
            Our scientists work hand-in-hand with herbalists to deliver purity without compromise."
          </p>
          <Link to="/learn" className="flex items-center gap-1 text-forest text-xs font-semibold">
            <Zap className="w-3.5 h-3.5" /> Explore our science
          </Link>
        </div>
      </div>
    </div>
  );
}