import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Circle, Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DailyCheckIn({ sub, onUpdated }) {
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const alreadyTaken = sub.lastCheckinDate === today;
  const pillsRemaining = sub.pillsRemaining ?? sub.totalPills ?? null;
  const isLow = pillsRemaining !== null && pillsRemaining <= 7;

  const handleToggle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (alreadyTaken) {
        // Undo: add doses back
        const newPills = pillsRemaining !== null ? Math.min((pillsRemaining + (sub.dailyDoses || 1)), sub.totalPills || 999) : null;
        await base44.entities.Subscription.update(sub.id, {
          lastCheckinDate: null,
          ...(newPills !== null && { pillsRemaining: newPills }),
        });
      } else {
        // Mark taken: subtract doses
        const newPills = pillsRemaining !== null ? Math.max(0, pillsRemaining - (sub.dailyDoses || 1)) : null;
        await base44.entities.Subscription.update(sub.id, {
          lastCheckinDate: today,
          ...(newPills !== null && { pillsRemaining: newPills, lowSupplyAlertSent: newPills <= 7 ? false : sub.lowSupplyAlertSent }),
        });
      }
      onUpdated?.();
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="mt-3 border-t border-border pt-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isLow && !alreadyTaken && (
            <div className="flex items-center gap-1 text-orange-500">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold">Only {pillsRemaining} left!</span>
            </div>
          )}
          {pillsRemaining !== null && !isLow && (
            <span className="text-[10px] text-muted-foreground">{pillsRemaining} pills remaining</span>
          )}
        </div>

        <button
          onClick={handleToggle}
          disabled={loading}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
            alreadyTaken
              ? 'bg-forest/10 text-forest border border-forest/20'
              : 'bg-secondary text-foreground border border-border hover:bg-forest/5 hover:border-forest/20'
          )}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : alreadyTaken ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-forest" />
          ) : (
            <Circle className="w-3.5 h-3.5" />
          )}
          {alreadyTaken ? 'Taken today ✓' : 'Mark as taken'}
        </button>
      </div>

      {/* Pill progress bar */}
      {pillsRemaining !== null && sub.totalPills && (
        <div className="mt-2">
          <div className="w-full bg-border rounded-full h-1.5">
            <div
              className={cn('h-1.5 rounded-full transition-all', isLow ? 'bg-orange-400' : 'bg-forest')}
              style={{ width: `${Math.round((pillsRemaining / sub.totalPills) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}