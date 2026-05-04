import { cn } from '@/lib/utils';
import { Shield, Star, Crown, Gem, Truck, Tag, Gift } from 'lucide-react';

const TIER_CONFIG = {
  Bronze: {
    badge: Shield,
    gradient: 'from-amber-600 to-amber-400',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    emoji: '🥉',
    perks: [
      { icon: Tag, label: '5% off every order', unlocked: true },
      { icon: Star, label: 'Earn 1pt per $1 spent', unlocked: true },
      { icon: Gift, label: 'Birthday bonus points', unlocked: true },
    ],
    shippingDiscount: null,
    minPoints: 0,
  },
  Silver: {
    badge: Star,
    gradient: 'from-slate-500 to-slate-400',
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    text: 'text-slate-700',
    emoji: '🥈',
    perks: [
      { icon: Tag, label: '10% off every order', unlocked: true },
      { icon: Truck, label: 'Free shipping on $50+', unlocked: true },
      { icon: Gift, label: 'Early access to new products', unlocked: true },
    ],
    shippingDiscount: 'Free shipping on orders $50+',
    minPoints: 500,
  },
  Gold: {
    badge: Crown,
    gradient: 'from-yellow-500 to-amber-400',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-700',
    emoji: '🥇',
    perks: [
      { icon: Tag, label: '15% off every order', unlocked: true },
      { icon: Truck, label: 'Free shipping on ALL orders', unlocked: true },
      { icon: Gift, label: 'Quarterly mystery gift', unlocked: true },
    ],
    shippingDiscount: 'Free shipping on all orders',
    minPoints: 2000,
  },
  Platinum: {
    badge: Gem,
    gradient: 'from-purple-600 to-purple-400',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-700',
    emoji: '💎',
    perks: [
      { icon: Tag, label: '20% off everything', unlocked: true },
      { icon: Truck, label: 'Priority free shipping (2-day)', unlocked: true },
      { icon: Gift, label: 'VIP access + dedicated support', unlocked: true },
    ],
    shippingDiscount: 'Priority 2-day free shipping',
    minPoints: 5000,
  },
};

const ALL_TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum'];

export default function TierBadges({ currentTier = 'Bronze', points = 0 }) {
  const config = TIER_CONFIG[currentTier];

  return (
    <div className="space-y-4">
      {/* Current Badge Hero */}
      <div className={`rounded-3xl bg-gradient-to-br ${config.gradient} p-5 text-white text-center`}>
        <div className="text-5xl mb-2">{config.emoji}</div>
        <h3 className="font-bold text-xl">{currentTier} Member</h3>
        <p className="text-white/80 text-sm mt-1">
          {config.shippingDiscount ? `✓ ${config.shippingDiscount}` : 'Earn more points to unlock shipping perks'}
        </p>
      </div>

      {/* Current Tier Perks */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
        <p className="font-bold text-sm text-foreground mb-3">{currentTier} Benefits</p>
        {config.perks.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-2.5 py-1.5">
            <div className={cn('w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0', config.bg)}>
              <Icon className={cn('w-3.5 h-3.5', config.text)} />
            </div>
            <span className="text-sm text-foreground">{label}</span>
          </div>
        ))}
      </div>

      {/* All Tier Progression */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
        <p className="font-bold text-sm text-foreground mb-3">All Tiers</p>
        <div className="space-y-3">
          {ALL_TIERS.map(tier => {
            const t = TIER_CONFIG[tier];
            const isCurrentOrPast = ALL_TIERS.indexOf(tier) <= ALL_TIERS.indexOf(currentTier);
            const isCurrent = tier === currentTier;
            return (
              <div key={tier} className={cn(
                'flex items-center gap-3 p-2.5 rounded-xl border transition-all',
                isCurrent ? `${t.bg} ${t.border}` : isCurrentOrPast ? 'bg-secondary border-border' : 'border-border opacity-50'
              )}>
                <div className={cn('w-8 h-8 rounded-xl bg-gradient-to-br flex items-center justify-center text-white text-sm flex-shrink-0', `bg-gradient-to-br ${t.gradient}`)}>
                  {t.emoji}
                </div>
                <div className="flex-1">
                  <p className={cn('font-bold text-xs', isCurrent ? t.text : isCurrentOrPast ? 'text-foreground' : 'text-muted-foreground')}>
                    {tier} {isCurrent && '← You are here'}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.minPoints.toLocaleString()}+ pts · {t.perks[0].label}</p>
                </div>
                {isCurrentOrPast && !isCurrent && (
                  <span className="text-[9px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">✓ Unlocked</span>
                )}
                {isCurrent && (
                  <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-full', t.bg, t.text)}>Active</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}