import { Flame } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LoyaltyStreakWidget({ profile }) {
  const streak = profile?.streak || 0;
  const points = profile?.loyaltyPoints || 0;
  const tier = profile?.loyaltyTier || 'Bronze';

  const tierColors = {
    Bronze: 'text-amber-600 bg-amber-50',
    Silver: 'text-slate-500 bg-slate-100',
    Gold: 'text-gold bg-gold-light',
    Platinum: 'text-purple-600 bg-purple-50',
  };

  return (
    <div className="px-4 mt-4">
      <Link to="/profile/loyalty">
        <div className="bg-card border border-border rounded-2xl p-3.5 flex items-center justify-between shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Daily Streak</p>
              <p className="font-bold text-foreground text-sm">{streak} day{streak !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Points</p>
              <p className="font-bold text-forest text-sm">{points.toLocaleString()}</p>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tierColors[tier]}`}>{tier}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}