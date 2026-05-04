const TIERS = [
  { name: 'Bronze', min: 0, max: 500, next: 'Silver', color: 'bg-amber-500', textColor: 'text-amber-600', reward: '5% off next order' },
  { name: 'Silver', min: 500, max: 1500, next: 'Gold', color: 'bg-slate-400', textColor: 'text-slate-500', reward: '10% off next order' },
  { name: 'Gold', min: 1500, max: 3000, next: 'Platinum', color: 'bg-gold', textColor: 'text-gold', reward: '15% off + free shipping' },
  { name: 'Platinum', min: 3000, max: 3000, next: null, color: 'bg-purple-500', textColor: 'text-purple-600', reward: '20% off everything' },
];

const REWARD_MILESTONES = [250, 500, 1000, 1500, 2000, 3000];

export default function LoyaltyProgressBar({ points = 0, tier = 'Bronze' }) {
  const currentTier = TIERS.find(t => t.name === tier) || TIERS[0];
  const nextTier = TIERS.find(t => t.name === currentTier.next);

  const progressPct = nextTier
    ? Math.min(100, ((points - currentTier.min) / (nextTier.min - currentTier.min)) * 100)
    : 100;

  const pointsToNext = nextTier ? Math.max(0, nextTier.min - points) : 0;

  // Find next reward milestone
  const nextMilestone = REWARD_MILESTONES.find(m => m > points);
  const prevMilestone = REWARD_MILESTONES.filter(m => m <= points).at(-1) || 0;
  const milestonePct = nextMilestone
    ? ((points - prevMilestone) / (nextMilestone - prevMilestone)) * 100
    : 100;

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card mx-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Loyalty Progress</p>
          <p className={`font-bold text-lg ${currentTier.textColor}`}>{tier} Member</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-forest text-xl">{points.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground">total points</p>
        </div>
      </div>

      {/* Tier progress bar */}
      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
          <span>{currentTier.name} ({currentTier.min.toLocaleString()} pts)</span>
          {nextTier && <span>{nextTier.name} ({nextTier.min.toLocaleString()} pts)</span>}
        </div>
        <div className="w-full h-3 bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${currentTier.color}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
        {nextTier ? (
          <p className="text-[10px] text-muted-foreground mt-1">
            <span className="font-bold text-forest">{pointsToNext.toLocaleString()} pts</span> until {nextTier.name} → unlocks <span className="font-semibold">{nextTier && TIERS.find(t => t.name === nextTier.name)?.reward}</span>
          </p>
        ) : (
          <p className="text-[10px] text-gold font-bold mt-1">🏆 Maximum tier reached — {currentTier.reward}</p>
        )}
      </div>

      {/* Next reward milestone */}
      {nextMilestone && (
        <div className="border-t border-border pt-3">
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
            <span>Next reward at {nextMilestone.toLocaleString()} pts</span>
            <span>{Math.round(milestonePct)}%</span>
          </div>
          <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gold transition-all duration-700"
              style={{ width: `${milestonePct}%` }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            <span className="font-bold text-forest">{(nextMilestone - points).toLocaleString()} pts</span> away from a reward discount
          </p>
        </div>
      )}
    </div>
  );
}