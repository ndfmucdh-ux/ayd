import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ChevronRight, Sparkles, Star, RefreshCw, Leaf, ArrowRight, Zap } from 'lucide-react';
import ProductCard from '@/components/shop/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';
import HarmonyStackSection from '@/components/home/HarmonyStackSection';
import LoyaltyStreakWidget from '@/components/home/LoyaltyStreakWidget';
import PersonalizedHealthFeed from '@/components/home/PersonalizedHealthFeed';
import AIAssistant from '@/components/assistant/AIAssistant';
import { useT, useLanguage, categoryLabel } from '@/lib/i18n';

const BANNERS = [
  { filter: 'Immunity', color: 'from-forest to-forest-light', emoji: '🌱', titleKey: 'banner1Title', subKey: 'banner1Sub', ctaKey: 'banner1Cta' },
  { filter: 'Stress Relief', color: 'from-[#2D5A4A] to-forest', emoji: '🌊', titleKey: 'banner2Title', subKey: 'banner2Sub', ctaKey: 'banner2Cta' },
  { filter: 'Sleep', color: 'from-[#1A3D5C] to-[#0D2B42]', emoji: '🌙', titleKey: 'banner3Title', subKey: 'banner3Sub', ctaKey: 'banner3Cta' },
];

const QUICK_CATS = ['Energy', 'Sleep', 'Immunity', 'Stress Relief', 'Heart Health', 'Prostate'];

export default function Home() {
  const t = useT();
  const lang = useLanguage();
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
      } catch (e) { console.error(e); }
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
        <div className="relative rounded-3xl overflow-hidden min-h-[190px]">
          <motion.div
            key={bannerIdx}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className={`bg-gradient-to-br ${banner.color} p-5 min-h-[190px] flex flex-col justify-between`}
          >
            <motion.div
              className="absolute right-[-20px] top-[-20px] w-44 h-44 rounded-full bg-white/10"
              animate={{ scale: [1, 1.12, 1], opacity: [0.15, 0.22, 0.15] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute right-8 bottom-[-30px] w-28 h-28 rounded-full bg-white/8"
              animate={{ scale: [1, 1.18, 1], opacity: [0.1, 0.18, 0.1] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            />
            <motion.div
              key={banner.emoji + bannerIdx}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-8xl select-none pointer-events-none"
              initial={{ opacity: 0, scale: 0.6, rotate: -10 }}
              animate={{ opacity: 0.22, scale: 1, rotate: 0 }}
              transition={{ duration: 0.5, ease: 'backOut' }}
            >
              {banner.emoji}
            </motion.div>

            <div className="relative z-10">
              <motion.p className="text-white/70 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">AYD Health</motion.p>
              <motion.h2 className="text-white font-extrabold text-2xl leading-tight whitespace-pre-line drop-shadow-sm">
                {t[banner.titleKey]}
              </motion.h2>
              <motion.p className="text-white/80 text-sm mt-1.5 max-w-[60%] leading-snug">
                {t[banner.subKey]}
              </motion.p>
            </div>

            <motion.div className="relative z-10 mt-3 flex items-center justify-between">
              <Link
                to={`/shop?category=${banner.filter}`}
                className="flex items-center gap-1.5 bg-white/25 hover:bg-white/35 text-white text-sm font-bold px-4 py-2 rounded-full backdrop-blur-sm transition-colors duration-200 border border-white/20"
              >
                {t[banner.ctaKey]} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <div className="flex gap-1.5 pr-1">
                {BANNERS.map((_, i) => (
                  <button key={i} onClick={() => setBannerIdx(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${i === bannerIdx ? 'bg-white w-5' : 'bg-white/40 w-1.5'}`}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Quick Categories */}
      <div className="px-4 mt-5">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none pr-4 scroll-touch">
          {QUICK_CATS.map(cat => (
            <Link key={cat} to={`/shop?category=${cat}`}
              className="flex-shrink-0 px-3 py-1.5 rounded-full bg-sage-light text-forest text-xs font-semibold border border-border hover:bg-forest hover:text-white transition-colors"
            >
              {categoryLabel(lang, cat)}
            </Link>
          ))}
        </div>
      </div>

      {user && <LoyaltyStreakWidget profile={profile} />}
      {user && profile?.quizCompleted && <HarmonyStackSection profile={profile} />}

      {user && !profile?.quizCompleted && (
        <div className="px-4 mt-5">
          <Link to="/profile/quiz">
            <motion.div whileHover={{ scale: 1.01 }} className="bg-gradient-to-r from-gold to-[#E8B520] rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Sparkles className="w-4 h-4 text-white" />
                  <span className="text-white font-bold text-sm">{t.discoverHarmony}</span>
                </div>
                <p className="text-white/80 text-xs">{t.quizSubtitle}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-white flex-shrink-0" />
            </motion.div>
          </Link>
        </div>
      )}

      {profile?.goals?.length > 0 && <PersonalizedHealthFeed goals={profile.goals} />}

      {/* Featured Products */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-bold text-foreground text-lg">{t.featuredProducts}</h2>
            <p className="text-muted-foreground text-xs">{t.scienceBacked}</p>
          </div>
          <Link to="/shop" className="text-xs font-semibold text-forest flex items-center gap-1">
            {t.viewAll} <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {loading
            ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
            : products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      {/* Harmony with Nature */}
      <div className="px-4 mt-8 mb-6">
        <div className="bg-gradient-to-br from-sage-light to-cream rounded-3xl p-5 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <Leaf className="w-4 h-4 text-forest" />
            <span className="text-forest font-bold text-sm">{t.harmonyWithNature}</span>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed mb-3">{t.harmonyQuote}</p>
          <Link to="/learn" className="flex items-center gap-1 text-forest text-xs font-semibold">
            <Zap className="w-3.5 h-3.5" /> {t.exploreScience}
          </Link>
        </div>
      </div>

      <AIAssistant />
    </div>
  );
}