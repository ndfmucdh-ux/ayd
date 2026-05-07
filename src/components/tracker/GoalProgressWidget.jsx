import { motion } from 'framer-motion';
import { Target } from 'lucide-react';

const GOAL_META = {
  'Energy':            { emoji: '⚡', category: 'Energy',        tip: 'Check in daily to boost your energy score' },
  'Stress Relief':     { emoji: '🧘', category: 'Stress Relief', tip: 'Consistency reduces cortisol over time' },
  'Better Sleep':      { emoji: '🌙', category: 'Sleep',         tip: 'Consistent intake supports deeper sleep cycles' },
  'Immunity Boost':    { emoji: '🛡️', category: 'Immunity',     tip: 'Daily doses build your immune resilience' },
  'Heart Health':      { emoji: '❤️', category: 'Heart Health',  tip: 'Regular intake supports cardiovascular health' },
  'Weight Management': { emoji: '⚖️', category: 'General',      tip: 'Combine with active lifestyle for best results' },
  'Mental Clarity':    { emoji: '🧠', category: 'General',       tip: 'Brain nutrients need daily replenishment' },
  'Muscle Recovery':   { emoji: '💪', category: 'General',       tip: 'Post-workout timing matters' },
  'Prostate Health':   { emoji: '🌿', category: 'Prostate',      tip: 'Long-term consistency is key' },
  'Anti-Aging':        { emoji: '✨', category: 'Antioxidant',   tip: 'Antioxidants work cumulatively over time' },
};

// Map user goals to subscription categories that support them
const GOAL_CATEGORIES = {
  'Energy':            ['Energy'],
  'Stress Relief':     ['Stress Relief'],
  'Better Sleep':      ['Sleep'],
  'Immunity Boost':    ['Immunity'],
  'Heart Health':      ['Heart Health'],
  'Weight Management': ['Energy', 'General Wellness'],
  'Mental Clarity':    ['Stress Relief', 'General Wellness'],
  'Muscle Recovery':   ['Energy', 'Bone & Joint'],
  'Prostate Health':   ['Prostate'],
  'Anti-Aging':        ['Antioxidant'],
};

function calcGoalProgress(goal, activeSubs, todayCheckedCount, totalSubs) {
  const relevantCategories = GOAL_CATEGORIES[goal] || [];
  
  // How many active subs are relevant to this goal?
  const relevantSubs = activeSubs.filter(s =>
    relevantCategories.some(cat =>
      (s.productName || '').toLowerCase().includes(cat.toLowerCase()) ||
      (s.category || '').toLowerCase().includes(cat.toLowerCase())
    )
  );

  // Base progress: do they have relevant supplements?
  const hasSub = relevantSubs.length > 0;
  // Consistency: today's check-in rate
  const consistencyRate = totalSubs > 0 ? todayCheckedCount / totalSubs : 0;
  // Score 0–100
  const baseScore = hasSub ? 55 : 20;
  const consistencyBonus = consistencyRate * 35;
  const subCountBonus = Math.min(10, relevantSubs.length * 5);
  return Math.min(100, Math.round(baseScore + consistencyBonus + subCountBonus));
}

function GoalBar({ goal, progress }) {
  const meta = GOAL_META[goal] || { emoji: '🌿', tip: '' };
  const color = progress >= 80 ? 'from-green-500 to-green-400'
    : progress >= 50 ? 'from-forest to-gold'
    : 'from-muted-foreground to-border';
  const label = progress >= 80 ? 'On Track' : progress >= 50 ? 'In Progress' : 'Needs Attention';
  const labelColor = progress >= 80 ? 'text-green-600' : progress >= 50 ? 'text-forest' : 'text-muted-foreground';

  return (
    <div className="py-2.5 border-b border-border last:border-b-0">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className="text-base">{meta.emoji}</span>
          <p className="text-xs font-semibold text-foreground">{goal}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold ${labelColor}`}>{label}</span>
          <span className="text-xs font-bold text-forest">{progress}%</span>
        </div>
      </div>
      <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
        />
      </div>
      <p className="text-[10px] text-muted-foreground mt-1">{meta.tip}</p>
    </div>
  );
}

export default function GoalProgressWidget({ profile, activeSubs, todayCheckedCount }) {
  const goals = profile?.goals || [];
  const totalSubs = activeSubs.length;

  if (goals.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-4 h-4 text-forest" />
          <p className="font-bold text-sm text-foreground">Goal Progress</p>
        </div>
        <p className="text-xs text-muted-foreground">
          Complete your <a href="/profile/quiz" className="text-forest font-semibold underline">health quiz</a> to track progress toward your goals.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-forest" />
          <p className="font-bold text-sm text-foreground">Goal Progress</p>
        </div>
        <span className="text-[10px] text-muted-foreground">
          {todayCheckedCount}/{totalSubs} taken today
        </span>
      </div>
      <p className="text-[10px] text-muted-foreground mb-3">
        Based on your active supplements & today's check-ins
      </p>
      <div>
        {goals.map(goal => (
          <GoalBar
            key={goal}
            goal={goal}
            progress={calcGoalProgress(goal, activeSubs, todayCheckedCount, totalSubs)}
          />
        ))}
      </div>
    </div>
  );
}