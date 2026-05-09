import { motion } from 'framer-motion';

const EMBLEMS = [
  {
    id: 'first_sub',
    emoji: '🌱',
    name: 'First Dose',
    desc: 'Started your wellness journey',
    color: '#30D158',
    glow: 'rgba(48,209,88,0.5)',
    condition: (subs) => subs.length > 0,
  },
  {
    id: 'active_3',
    emoji: '🧬',
    name: 'Stack Builder',
    desc: '3 active subscriptions',
    color: '#00D4FF',
    glow: 'rgba(0,212,255,0.5)',
    condition: (subs) => subs.filter(s => s.status === 'active').length >= 3,
  },
  {
    id: 'consistent',
    emoji: '⚗️',
    name: 'Consistent',
    desc: 'Never missed a delivery',
    color: '#BF5AF2',
    glow: 'rgba(191,90,242,0.5)',
    condition: (subs) => subs.filter(s => s.status === 'active').length >= 1 && subs.every(s => s.status !== 'cancelled'),
  },
  {
    id: '6_months',
    emoji: '🛡️',
    name: 'Half-Year Hero',
    desc: 'Subscribed for 6+ months',
    color: '#FF9F0A',
    glow: 'rgba(255,159,10,0.5)',
    condition: (subs) => subs.some(s => {
      if (!s.created_date) return false;
      return (new Date() - new Date(s.created_date)) >= 1000 * 60 * 60 * 24 * 180;
    }),
  },
  {
    id: '1_year',
    emoji: '🌟',
    name: 'Annual Devotee',
    desc: 'A full year of consistency',
    color: '#FFD60A',
    glow: 'rgba(255,214,10,0.6)',
    condition: (subs) => subs.some(s => {
      if (!s.created_date) return false;
      return (new Date() - new Date(s.created_date)) >= 1000 * 60 * 60 * 24 * 365;
    }),
  },
  {
    id: 'full_stack',
    emoji: '👑',
    name: 'Full Stack',
    desc: '5 or more active subscriptions',
    color: '#FF6B35',
    glow: 'rgba(255,107,53,0.5)',
    condition: (subs) => subs.filter(s => s.status === 'active').length >= 5,
  },
];

function Emblem({ emblem, earned, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, type: 'spring', stiffness: 180, damping: 20 }}
      className="flex flex-col items-center gap-2"
    >
      {/* Hexagonal emblem shape via clip + border */}
      <div className="relative">
        <motion.div
          className="w-16 h-16 flex items-center justify-center text-3xl"
          style={{
            background: earned
              ? `conic-gradient(from 180deg, ${emblem.color}44, ${emblem.color}11, ${emblem.color}44)`
              : 'rgba(255,255,255,0.04)',
            borderRadius: '22% 78% 22% 78% / 78% 22% 78% 22%',
            border: earned ? `1.5px solid ${emblem.color}55` : '1.5px solid rgba(255,255,255,0.08)',
            boxShadow: earned ? `0 0 20px ${emblem.glow}` : 'none',
          }}
          animate={earned ? {
            borderRadius: [
              '22% 78% 22% 78% / 78% 22% 78% 22%',
              '60% 40% 60% 40% / 40% 60% 40% 60%',
              '22% 78% 22% 78% / 78% 22% 78% 22%',
            ],
          } : {}}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span style={{ filter: earned ? 'none' : 'grayscale(1) opacity(0.2)' }}>{emblem.emoji}</span>
        </motion.div>

        {earned && (
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: delay + 0.3, type: 'spring', stiffness: 300 }}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] border-2 border-[#1C1C1E]"
            style={{ backgroundColor: emblem.color }}
          >
            ✦
          </motion.div>
        )}
      </div>

      <div className="text-center">
        <p className="text-[10px] font-bold leading-tight" style={{ color: earned ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)' }}>
          {emblem.name}
        </p>
        <p className="text-[8px] text-white/30 mt-0.5 leading-tight max-w-[72px] mx-auto">{emblem.desc}</p>
      </div>
    </motion.div>
  );
}

export default function SubscriptionEmblems({ subscriptions = [] }) {
  const earned = EMBLEMS.map(e => ({ ...e, earned: e.condition(subscriptions) }));
  const earnedCount = earned.filter(e => e.earned).length;

  return (
    <div className="bg-[#1C1C1E] rounded-3xl border border-white/8 shadow-card overflow-hidden">
      <div className="px-5 pt-5 pb-2 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-white text-base">Subscription Emblems</h3>
          <p className="text-[10px] text-white/30 mt-0.5">Earned through loyal consumption</p>
        </div>
        <div className="flex items-center gap-1 bg-white/8 rounded-full px-3 py-1">
          <span className="text-xs font-bold text-white">{earnedCount}/{EMBLEMS.length}</span>
        </div>
      </div>

      <div className="px-5 pb-5 grid grid-cols-3 gap-5 mt-3">
        {earned.map((emblem, i) => (
          <Emblem key={emblem.id} emblem={emblem} earned={emblem.earned} delay={i * 0.07} />
        ))}
      </div>

      {earnedCount === 0 && (
        <div className="px-5 pb-5 -mt-3">
          <div className="bg-white/4 rounded-2xl p-3 text-center">
            <p className="text-[11px] text-white/30">Subscribe to products to unlock emblems</p>
          </div>
        </div>
      )}
    </div>
  );
}