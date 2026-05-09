import { Flame, Star, TrendingUp, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const TIER_COLORS = {
  Bronze: 'text-amber-600 bg-amber-50 border-amber-200',
  Silver: 'text-slate-500 bg-slate-50 border-slate-200',
  Gold: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  Platinum: 'text-purple-600 bg-purple-50 border-purple-200',
};

export default function ConsistencyStreakWidget({ profile }) {
  const streak = profile?.streak || 0;
  const points = profile?.loyaltyPoints || 0;
  const tier = profile?.loyaltyTier || 'Bronze';
  const tierColor = TIER_COLORS[tier] || TIER_COLORS.Bronze;

  // Next streak milestone
  const milestones = [7, 14, 30, 60, 90, 180, 365];
  const nextMilestone = milestones.find(m => m > streak) || 365;
  const prevMilestone = milestones.filter(m => m <= streak).at(-1) || 0;
  const streakPct = nextMilestone ? Math.min(100, ((streak - prevMilestone) / (nextMilestone - prevMilestone)) * 100) : 100;

  return (
    <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Your Progress</p>
        <Link to="/profile/loyalty" className="text-[10px] text-forest font-semibold flex items-center gap-0.5">
          Details <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="p-4 grid grid-cols-2 gap-3">
        {/* Streak */}
        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-3 text-center">
          <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
          <p className="font-bold text-foreground text-xl">{streak}</p>
          <p className="text-[10px] text-muted-foreground">Day Streak</p>
          {streak > 0 && (
            <p className="text-[9px] text-orange-600 font-semibold mt-0.5">🔥 Keep it up!</p>
          )}
        </div>

        {/* Points */}
        <div className="bg-yellow-50 border border-yellow-100 rounded-2xl p-3 text-center">
          <Star className="w-5 h-5 text-gold fill-gold mx-auto mb-1" />
          <p className="font-bold text-foreground text-xl">{points.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground">Total Points</p>
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${tierColor}`}>{tier}</span>
        </div>
      </div>

      {/* Streak progress to next milestone */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
          <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Streak goal</span>
          <span>{streak} / {nextMilestone} days</span>
        </div>
        <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${streakPct}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-orange-400 to-gold"
          />
        </div>
        <p className="text-[9px] text-muted-foreground mt-1 text-right">{nextMilestone - streak} more days to milestone</p>
      </div>
    </div>
  );
}