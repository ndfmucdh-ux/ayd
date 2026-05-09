import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

// ─── Badge definitions ────────────────────────────────────────────────
const BADGES = [
  // Streak milestones
  { id: 'streak_7',   emoji: '🔥', name: 'Week Warrior',      desc: '7-day check-in streak',           category: 'streak',       condition: (p) => (p?.streak || 0) >= 7,   color: '#FF6B35', glow: 'rgba(255,107,53,0.4)' },
  { id: 'streak_14',  emoji: '⚡', name: 'Fortnight Force',   desc: '14-day check-in streak',          category: 'streak',       condition: (p) => (p?.streak || 0) >= 14,  color: '#FFD60A', glow: 'rgba(255,214,10,0.4)' },
  { id: 'streak_30',  emoji: '🌙', name: 'Month Master',      desc: '30-day consistency streak',       category: 'streak',       condition: (p) => (p?.streak || 0) >= 30,  color: '#BF5AF2', glow: 'rgba(191,90,242,0.4)' },
  { id: 'streak_90',  emoji: '🏆', name: 'Iron Habit',        desc: '90 days of daily dedication',     category: 'streak',       condition: (p) => (p?.streak || 0) >= 90,  color: '#FFD700', glow: 'rgba(255,215,0,0.5)'  },
  { id: 'streak_365', emoji: '👑', name: 'Legendary',         desc: 'A full year of wellness',         category: 'streak',       condition: (p) => (p?.streak || 0) >= 365, color: '#FF9F0A', glow: 'rgba(255,159,10,0.5)'  },

  // Loyalty / points
  { id: 'pts_100',    emoji: '⭐', name: 'First Steps',       desc: 'Earned 100 loyalty points',       category: 'loyalty',      condition: (p) => (p?.loyaltyPoints || 0) >= 100,  color: '#4CD964', glow: 'rgba(76,217,100,0.4)'  },
  { id: 'pts_500',    emoji: '💎', name: 'Silver Soul',       desc: 'Reached Silver tier',             category: 'loyalty',      condition: (p) => (p?.loyaltyPoints || 0) >= 500,  color: '#636E72', glow: 'rgba(99,110,114,0.4)'  },
  { id: 'pts_2000',   emoji: '🥇', name: 'Gold Standard',    desc: 'Reached Gold tier — elite!',      category: 'loyalty',      condition: (p) => (p?.loyaltyPoints || 0) >= 2000, color: '#FFD700', glow: 'rgba(255,215,0,0.5)'   },
  { id: 'pts_5000',   emoji: '💜', name: 'Platinum Mind',     desc: 'Achieved Platinum status',        category: 'loyalty',      condition: (p) => (p?.loyaltyPoints || 0) >= 5000, color: '#BF5AF2', glow: 'rgba(191,90,242,0.5)'  },

  // Subscription emblems
  { id: 'sub_first',  emoji: '🌱', name: 'Subscribed',        desc: 'Started your first subscription', category: 'subscription', condition: (p, s) => s?.length > 0,        color: '#30D158', glow: 'rgba(48,209,88,0.4)'   },
  { id: 'sub_multi',  emoji: '🧬', name: 'Stack Builder',     desc: 'Running 3+ active subscriptions', category: 'subscription', condition: (p, s) => s?.filter(x=>x.status==='active').length >= 3, color: '#00D4FF', glow: 'rgba(0,212,255,0.4)' },
  { id: 'sub_loyal',  emoji: '🛡️', name: 'Loyal Member',     desc: '6+ months of subscriptions',      category: 'subscription', condition: (p, s) => s?.some(x => {
    if (!x.created_date) return false;
    const months = (new Date() - new Date(x.created_date)) / (1000*60*60*24*30);
    return months >= 6;
  }), color: '#FF9F0A', glow: 'rgba(255,159,10,0.4)' },
  { id: 'sub_year',   emoji: '🌟', name: 'Annual Devotee',    desc: 'Subscribed for over a year',      category: 'subscription', condition: (p, s) => s?.some(x => {
    if (!x.created_date) return false;
    const months = (new Date() - new Date(x.created_date)) / (1000*60*60*24*30);
    return months >= 12;
  }), color: '#FFD60A', glow: 'rgba(255,214,10,0.5)' },

  // Goal & health
  { id: 'quiz',       emoji: '🧠', name: 'Health Mapped',     desc: 'Completed your health quiz',      category: 'health',       condition: (p) => p?.quizCompleted,         color: '#007AFF', glow: 'rgba(0,122,255,0.4)'   },
  { id: 'goals_3',    emoji: '🎯', name: 'Goal Setter',       desc: 'Set 3 or more health goals',      category: 'health',       condition: (p) => (p?.goals?.length || 0) >= 3, color: '#FF2D55', glow: 'rgba(255,45,85,0.4)'  },
  { id: 'wishlist',   emoji: '❤️', name: 'Curator',           desc: 'Saved 5+ items to wishlist',      category: 'health',       condition: (p) => (p?.wishlist?.length || 0) >= 5, color: '#FF6B6B', glow: 'rgba(255,107,107,0.4)' },
  { id: 'harmony',    emoji: '🌿', name: 'Harmony Stack',     desc: 'Built your AI supplement stack',  category: 'health',       condition: (p) => (p?.harmonyStack?.length || 0) > 0, color: '#30D158', glow: 'rgba(48,209,88,0.4)' },

  // Special medals
  { id: 'referral',   emoji: '👥', name: 'Ambassador',        desc: 'Referred a friend to AYD',        category: 'special',      condition: (p) => !!p?.referralCode,        color: '#FF6B35', glow: 'rgba(255,107,53,0.4)'  },
  { id: 'challenge',  emoji: '🏅', name: 'Challenger',        desc: 'Completed a 30-day challenge',    category: 'special',      condition: (p) => p?.activeChallenges?.some(c => c.completed), color: '#FFD700', glow: 'rgba(255,215,0,0.5)' },
];

const CATEGORY_LABELS = {
  streak: '🔥 Consistency',
  loyalty: '⭐ Loyalty',
  subscription: '🔄 Subscriptions',
  health: '🧠 Health',
  special: '🏅 Special',
};

function BadgeCard({ badge, earned, delay = 0 }) {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <>
      <motion.button
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay, duration: 0.4, type: 'spring', stiffness: 200, damping: 18 }}
        onClick={() => earned && setShowDetail(true)}
        className="flex flex-col items-center gap-1.5 relative"
        whileTap={earned ? { scale: 0.92 } : {}}
      >
        {/* Badge circle */}
        <div className="relative">
          <motion.div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl relative overflow-hidden"
            style={{
              background: earned
                ? `radial-gradient(circle at 30% 30%, ${badge.color}33, ${badge.color}15)`
                : 'rgba(255,255,255,0.05)',
              border: earned ? `1.5px solid ${badge.color}55` : '1.5px solid rgba(255,255,255,0.08)',
              boxShadow: earned ? `0 0 16px ${badge.glow}, 0 2px 8px rgba(0,0,0,0.4)` : 'none',
            }}
            animate={earned ? {
              boxShadow: [
                `0 0 12px ${badge.glow}, 0 2px 8px rgba(0,0,0,0.4)`,
                `0 0 22px ${badge.glow}, 0 2px 8px rgba(0,0,0,0.4)`,
                `0 0 12px ${badge.glow}, 0 2px 8px rgba(0,0,0,0.4)`,
              ]
            } : {}}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span style={{ filter: earned ? 'none' : 'grayscale(1) opacity(0.25)' }}>{badge.emoji}</span>
            {/* Shine effect on earned */}
            {earned && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"
                animate={{ opacity: [0, 0.4, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: delay * 2 }}
              />
            )}
          </motion.div>

          {/* Lock icon for unearned */}
          {!earned && (
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#2C2C2E] rounded-full flex items-center justify-center border border-white/10">
              <span className="text-[8px]">🔒</span>
            </div>
          )}

          {/* Check for earned */}
          {earned && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: delay + 0.2, type: 'spring' }}
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center border border-[#1C1C1E]"
              style={{ backgroundColor: badge.color }}
            >
              <span className="text-[8px] font-bold text-white">✓</span>
            </motion.div>
          )}
        </div>

        <p className="text-[9px] font-semibold text-center leading-tight max-w-[56px]"
           style={{ color: earned ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.3)' }}>
          {badge.name}
        </p>
      </motion.button>

      {/* Detail modal */}
      <AnimatePresence>
        {showDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowDetail(false)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-lg bg-[#1C1C1E] rounded-t-3xl p-6 pb-10 border-t border-white/10"
            >
              <div className="flex justify-end mb-2">
                <button onClick={() => setShowDetail(false)} className="p-1.5 rounded-full bg-white/10">
                  <X className="w-4 h-4 text-white/60" />
                </button>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <motion.div
                  className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${badge.color}44, ${badge.color}22)`,
                    border: `2px solid ${badge.color}66`,
                    boxShadow: `0 0 32px ${badge.glow}`,
                  }}
                  animate={{ rotate: [0, 2, -2, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {badge.emoji}
                </motion.div>
                <div>
                  <p className="font-bold text-white text-xl">{badge.name}</p>
                  <p className="text-white/50 text-sm mt-1">{badge.desc}</p>
                </div>
                <div className="px-4 py-2 rounded-full" style={{ backgroundColor: `${badge.color}22`, border: `1px solid ${badge.color}44` }}>
                  <p className="text-xs font-bold" style={{ color: badge.color }}>✓ Achievement Unlocked</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function HealthBadges({ profile, subscriptions = [] }) {
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = ['all', ...Object.keys(CATEGORY_LABELS)];

  const evaluatedBadges = BADGES.map(badge => ({
    ...badge,
    earned: badge.condition(profile, subscriptions),
  }));

  const earnedCount = evaluatedBadges.filter(b => b.earned).length;

  const filtered = activeCategory === 'all'
    ? evaluatedBadges
    : evaluatedBadges.filter(b => b.category === activeCategory);

  // Sort: earned first
  const sorted = [...filtered].sort((a, b) => (b.earned ? 1 : 0) - (a.earned ? 1 : 0));

  return (
    <div className="bg-[#1C1C1E] rounded-3xl border border-white/8 shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-white text-base">Achievements</h3>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1.5 bg-white/8 rounded-full px-3 py-1"
          >
            <span className="text-xs font-bold text-white">{earnedCount}</span>
            <span className="text-white/40 text-xs">/</span>
            <span className="text-xs text-white/40">{BADGES.length}</span>
          </motion.div>
        </div>
        {/* Progress bar */}
        <div className="w-full h-1.5 bg-white/8 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#FF6B35] via-[#FFD60A] to-[#30D158]"
            initial={{ width: 0 }}
            animate={{ width: `${(earnedCount / BADGES.length) * 100}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </div>
        <p className="text-[10px] text-white/30 mt-1">{Math.round((earnedCount / BADGES.length) * 100)}% complete</p>
      </div>

      {/* Category filter */}
      <div className="flex gap-1.5 px-5 pb-3 overflow-x-auto scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all ${
              activeCategory === cat
                ? 'bg-white text-[#1C1C1E]'
                : 'bg-white/8 text-white/50 hover:bg-white/12'
            }`}
          >
            {cat === 'all' ? '✦ All' : CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Badge grid */}
      <div className="px-5 pb-5 grid grid-cols-4 gap-4">
        {sorted.map((badge, i) => (
          <BadgeCard key={badge.id} badge={badge} earned={badge.earned} delay={i * 0.04} />
        ))}
      </div>
    </div>
  );
}