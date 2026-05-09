import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Circle, Flame } from 'lucide-react';

/**
 * Builds a set of "fully completed" date strings based on subscription check-in data.
 * A day is "full" if every active subscription was checked in.
 * We use lastCheckinDate + streak to reconstruct recent history.
 */
function buildCheckedDays(subscriptions, streak) {
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const checkedSet = new Set();

  if (activeSubs.length === 0) return checkedSet;

  // Today: checked if ALL active subs have lastCheckinDate === today
  const allCheckedToday = activeSubs.every(s => s.lastCheckinDate === todayStr);
  if (allCheckedToday) checkedSet.add(todayStr);

  // Fill back the streak days as fully completed (streak = consecutive days before today)
  const streakDays = Math.min(streak || 0, 90);
  for (let i = 1; i <= streakDays; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    checkedSet.add(d.toISOString().split('T')[0]);
  }

  // Also mark partial days based on individual sub check-ins in the last 30 days
  // A sub's lastCheckinDate tells us when it was last taken
  activeSubs.forEach(sub => {
    if (sub.lastCheckinDate && sub.lastCheckinDate !== todayStr) {
      // Mark that day as partial (not added here — we handle partial separately)
    }
  });

  return checkedSet;
}

function buildPartialDays(subscriptions, checkedDays) {
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const todayStr = new Date().toISOString().split('T')[0];
  const partialSet = new Set();

  activeSubs.forEach(sub => {
    if (sub.lastCheckinDate && sub.lastCheckinDate !== todayStr && !checkedDays.has(sub.lastCheckinDate)) {
      partialSet.add(sub.lastCheckinDate);
    }
  });
  return partialSet;
}

export default function ConsistencyCalendar({ subscriptions, streak }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const checkedDays = useMemo(() => buildCheckedDays(subscriptions, streak), [subscriptions, streak]);
  const partialDays = useMemo(() => buildPartialDays(subscriptions, checkedDays), [subscriptions, checkedDays]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = today.toISOString().split('T')[0];

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const canGoNext = viewDate < new Date(today.getFullYear(), today.getMonth(), 1);

  // Count full days this month
  const fullDaysThisMonth = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(year, month, i + 1).toISOString().split('T')[0];
    return checkedDays.has(d) ? 1 : 0;
  }).reduce((a, b) => a + b, 0);

  const activeSubs = subscriptions.filter(s => s.status === 'active');

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-orange-500" />
          <p className="font-bold text-sm text-foreground">Consistency Calendar</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prevMonth} className="p-1 rounded-lg hover:bg-secondary">
            <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          <span className="text-xs font-semibold text-foreground px-1">{monthName}</span>
          <button onClick={nextMonth} disabled={!canGoNext} className="p-1 rounded-lg hover:bg-secondary disabled:opacity-30">
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Month summary */}
      <p className="text-[10px] text-muted-foreground mb-3">
        {fullDaysThisMonth} full day{fullDaysThisMonth !== 1 ? 's' : ''} completed · {streak || 0}-day streak
      </p>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {['S','M','T','W','T','F','S'].map((d, i) => (
          <div key={i} className="text-center text-[9px] font-bold text-muted-foreground py-0.5">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {/* Empty cells before first day */}
        {Array(firstDayOfMonth).fill(null).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const dayNum = i + 1;
          const dateStr = new Date(year, month, dayNum).toISOString().split('T')[0];
          const isToday = dateStr === todayStr;
          const isFuture = dateStr > todayStr;
          const isFull = checkedDays.has(dateStr);
          const isPartial = partialDays.has(dateStr);

          let bg = 'bg-background';
          let textColor = 'text-muted-foreground';
          let ring = '';

          if (isFull) {
            bg = 'bg-forest';
            textColor = 'text-white';
          } else if (isPartial) {
            bg = 'bg-forest/20';
            textColor = 'text-forest';
          } else if (isToday) {
            bg = 'bg-gold/10';
            textColor = 'text-gold';
            ring = 'ring-1 ring-gold';
          } else if (isFuture) {
            bg = 'bg-background';
            textColor = 'text-muted-foreground/30';
          }

          return (
            <div
              key={dayNum}
              className={`aspect-square flex items-center justify-center rounded-lg text-[10px] font-bold transition-all ${bg} ${textColor} ${ring}`}
            >
              {isFull && !isToday ? (
                <CheckCircle2 className="w-3 h-3 text-white" />
              ) : (
                <span>{dayNum}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-forest" />
          <span className="text-[9px] text-muted-foreground">Full routine</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-forest/20" />
          <span className="text-[9px] text-muted-foreground">Partial</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-gold/10 ring-1 ring-gold" />
          <span className="text-[9px] text-muted-foreground">Today</span>
        </div>
        {activeSubs.length === 0 && (
          <p className="text-[9px] text-muted-foreground ml-auto italic">Subscribe to track</p>
        )}
      </div>
    </div>
  );
}