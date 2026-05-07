import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Flame, Star, Zap, Shield, Award } from 'lucide-react';

// Milestones based on consecutive/weekly check-in streaks
const MILESTONES = [
  {
    id: 'first_checkin',
    label: 'First Step',
    description: 'Completed your first supplement check-in',
    icon: Zap,
    color: 'bg-gold/15 text-gold border-gold/30',
    iconBg: 'bg-gold/20',
    threshold: 1,
  },
  {
    id: 'streak_3',
    label: '3-Day Streak',
    description: '3 days of consistent supplement intake',
    icon: Flame,
    color: 'bg-orange-50 text-orange-600 border-orange-200',
    iconBg: 'bg-orange-100',
    threshold: 3,
  },
  {
    id: 'streak_5',
    label: 'Halfway Hero',
    description: '5 days of consistent supplement intake',
    icon: Star,
    color: 'bg-purple-50 text-purple-600 border-purple-200',
    iconBg: 'bg-purple-100',
    threshold: 5,
  },
  {
    id: 'streak_7',
    label: 'Full Week! 🎉',
    description: '7 days straight — you\'re unstoppable!',
    icon: Trophy,
    color: 'bg-forest/10 text-forest border-forest/25',
    iconBg: 'bg-forest/15',
    threshold: 7,
  },
  {
    id: 'streak_14',
    label: 'Two Weeks Strong',
    description: '14-day wellness champion',
    icon: Shield,
    color: 'bg-blue-50 text-blue-600 border-blue-200',
    iconBg: 'bg-blue-100',
    threshold: 14,
  },
  {
    id: 'streak_30',
    label: 'Monthly Master',
    description: '30 days of perfect supplement consistency',
    icon: Award,
    color: 'bg-gradient-to-r from-gold/10 to-amber-50 text-amber-700 border-gold/40',
    iconBg: 'bg-gold/20',
    threshold: 30,
  },
];

export default function MilestoneBadges({ streak = 0, todayCheckedCount = 0, totalSubs = 0 }) {
  // A day "counts" if all active subs were checked in (or at least 1 if no subs)
  const effectiveStreak = streak;
  const todayComplete = totalSubs > 0 && todayCheckedCount >= totalSubs;

  const earned = MILESTONES.filter(m => effectiveStreak >= m.threshold || (m.threshold === 1 && todayCheckedCount > 0));
  const next = MILESTONES.find(m => effectiveStreak < m.threshold && !(m.threshold === 1 && todayCheckedCount > 0));

  if (totalSubs === 0) return null;

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-gold" />
          <p className="font-bold text-sm text-foreground">Milestone Badges</p>
        </div>
        <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-full">
          <Flame className="w-3 h-3 text-orange-500" />
          <span className="text-xs font-bold text-orange-600">{effectiveStreak} day streak</span>
        </div>
      </div>

      {/* Today's progress */}
      {totalSubs > 0 && (
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-4 text-xs font-semibold ${
          todayComplete ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-sage-light text-forest border border-forest/10'
        }`}>
          <span>{todayComplete ? '✅' : '⏳'}</span>
          <span>
            {todayComplete
              ? `Today complete! ${effectiveStreak > 0 ? `You're on a ${effectiveStreak}-day streak.` : ''}`
              : `${todayCheckedCount}/${totalSubs} supplements taken today — keep going!`
            }
          </span>
        </div>
      )}

      {/* Earned badges */}
      {earned.length > 0 && (
        <>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2">Earned</p>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <AnimatePresence>
              {earned.map((m, i) => {
                const Icon = m.icon;
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.06 }}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border ${m.color}`}
                  >
                    <div className={`w-8 h-8 rounded-lg ${m.iconBg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold leading-tight">{m.label}</p>
                      <p className="text-[9px] opacity-70 leading-tight mt-0.5 line-clamp-2">{m.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Next milestone */}
      {next && (
        <div>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-2">Next Milestone</p>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary border border-border">
            <div className="w-9 h-9 rounded-xl bg-border flex items-center justify-center flex-shrink-0">
              <next.icon className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground">{next.label}</p>
              <p className="text-[10px] text-muted-foreground">{next.description}</p>
              {/* Progress bar toward next */}
              <div className="mt-1.5 w-full h-1.5 bg-border rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-gold to-amber-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (effectiveStreak / next.threshold) * 100)}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <p className="text-[9px] text-muted-foreground mt-0.5">
                {Math.max(0, next.threshold - effectiveStreak)} more day{next.threshold - effectiveStreak !== 1 ? 's' : ''} to go
              </p>
            </div>
          </div>
        </div>
      )}

      {earned.length === MILESTONES.length && (
        <p className="text-center text-xs font-bold text-gold mt-2">🏆 All milestones unlocked — you're a wellness legend!</p>
      )}
    </div>
  );
}