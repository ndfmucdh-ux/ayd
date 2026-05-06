import { Target, RefreshCw, Star, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getTranslation, useLanguage } from '@/lib/i18n';

const GOAL_EMOJIS = {
  'Energy': '⚡',
  'Stress Relief': '🧘',
  'Better Sleep': '🌙',
  'Immunity Boost': '🛡️',
  'Heart Health': '❤️',
  'Weight Management': '⚖️',
  'Mental Clarity': '🧠',
  'Muscle Recovery': '💪',
  'Prostate Health': '🌿',
  'Anti-Aging': '✨',
};

const TIER_MILESTONES = [250, 500, 1000, 1500, 2000, 3000];

export default function WellnessDashboardWidget({ profile, subscriptions = [] }) {
  const lang = useLanguage();
  const t = getTranslation(lang);
  const goals = profile?.goals || [];
  const points = profile?.loyaltyPoints || 0;
  const tier = profile?.loyaltyTier || 'Bronze';
  const activeSubs = subscriptions.filter(s => s.status === 'active');

  // Next reward milestone
  const nextMilestone = TIER_MILESTONES.find(m => m > points);
  const prevMilestone = TIER_MILESTONES.filter(m => m <= points).at(-1) || 0;
  const milestonePct = nextMilestone
    ? Math.min(100, ((points - prevMilestone) / (nextMilestone - prevMilestone)) * 100)
    : 100;
  const pointsLeft = nextMilestone ? nextMilestone - points : 0;

  const tierColors = {
    Bronze: 'text-amber-600 bg-amber-50',
    Silver: 'text-slate-500 bg-slate-100',
    Gold: 'text-gold bg-gold-light',
    Platinum: 'text-purple-600 bg-purple-50',
  };

  return (
    <div className="mx-4 mt-5 bg-card rounded-2xl border border-border shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <h3 className="font-bold text-sm text-foreground">{t.myWellnessSummary}</h3>
        <a href="/profile" className="text-[10px] text-forest font-semibold flex items-center gap-0.5">
          {t.viewProfile} <ChevronRight className="w-3 h-3" />
        </a>
      </div>

      <div className="p-4 space-y-4">
        {/* Health Goals */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Target className="w-3.5 h-3.5 text-forest" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">{t.healthGoals}</p>
          </div>
          {goals.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {goals.map(g => (
                <span key={g} className="flex items-center gap-1 px-2 py-1 bg-sage-light text-forest rounded-full text-[11px] font-semibold">
                  <span>{GOAL_EMOJIS[g] || '🌿'}</span> {g}
                </span>
              ))}
            </div>
          ) : (
            <a href="/profile/quiz" className="text-xs text-muted-foreground underline">
              {t.takeQuiz}
            </a>
          )}
        </div>

        {/* Active Subscriptions */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <RefreshCw className="w-3.5 h-3.5 text-forest" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">{t.activeSubscriptions}</p>
          </div>
          {activeSubs.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none">
              {activeSubs.map(sub => (
                <div key={sub.id} className="flex-shrink-0 flex items-center gap-1.5 bg-sage-light px-2.5 py-1.5 rounded-xl">
                  {sub.productImage ? (
                    <img src={sub.productImage} alt={sub.productName} className="w-5 h-5 rounded-md object-cover" />
                  ) : (
                    <span className="text-sm">🌿</span>
                  )}
                  <div>
                    <p className="text-[10px] font-semibold text-forest leading-none line-clamp-1 max-w-[90px]">{sub.productName}</p>
                    <p className="text-[9px] text-muted-foreground capitalize">{sub.interval}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <a href="/shop" className="text-xs text-muted-foreground underline">
              {t.noActiveSubs}
            </a>
          )}
        </div>

        {/* Loyalty Points Progress */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-gold fill-gold" />
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">{t.loyaltyPoints}</p>
            </div>
            <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', tierColors[tier])}>
              {tier}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
            <span className="font-bold text-forest text-sm">{points.toLocaleString()} pts</span>
            {nextMilestone && <span>{pointsLeft.toLocaleString()} {t.ptsToNextReward}</span>}
          </div>
          <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold to-amber-400 transition-all duration-700"
              style={{ width: `${milestonePct}%` }}
            />
          </div>
          {nextMilestone && (
            <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
              <span>{prevMilestone.toLocaleString()}</span>
              <span className="font-semibold">{t.rewardAt} {nextMilestone.toLocaleString()} {t.pts}</span>
              <span>{nextMilestone.toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}