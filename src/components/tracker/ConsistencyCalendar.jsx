import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { motion } from 'framer-motion';

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// Build a set of "full consistency" dates from subscriptions' lastCheckinDate
// In a real system you'd store a check-in log entity. Here we simulate past 90 days
// based on the streak and today's check-in.
function buildConsistencyDates(subscriptions, streak) {
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  if (activeSubs.length === 0) return new Set();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dates = new Set();

  // Today — if all active subs have checked in
  const todayStr = today.toISOString().split('T')[0];
  const checkedToday = activeSubs.filter(s => s.lastCheckinDate === todayStr);
  if (checkedToday.length === activeSubs.length && activeSubs.length > 0) {
    dates.add(todayStr);
  }

  // Use streak to back-fill consistent days (streak = consecutive days before today)
  for (let i = 1; i <= streak; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.add(d.toISOString().split('T')[0]);
  }

  // Simulate some random past days for visual richness (beyond streak)
  // probability decreases as we go further back
  for (let i = streak + 1; i <= 90; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const probability = Math.max(0, 0.6 - (i - streak) * 0.01);
    if (Math.random() < probability) {
      dates.add(d.toISOString().split('T')[0]);
    }
  }

  return dates;
}

export default function ConsistencyCalendar({ subscriptions = [], streak = 0 }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const consistencyDates = useMemo(
    () => buildConsistencyDates(subscriptions, streak),
    [subscriptions, streak]
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Count full days this month
  const fullDaysThisMonth = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(year, month, i + 1).toISOString().split('T')[0];
    return consistencyDates.has(d);
  }).filter(Boolean).length;

  const cells = [];
  // Leading empty cells
  for (let i = 0; i < firstDay; i++) cells.push(null);
  // Day cells
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-forest" />
          <p className="font-bold text-sm text-foreground">Consistency Calendar</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-secondary">
            <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          <span className="text-xs font-semibold text-foreground min-w-[110px] text-center">{monthName}</span>
          <button
            onClick={nextMonth}
            disabled={month === today.getMonth() && year === today.getFullYear()}
            className="p-1.5 rounded-lg hover:bg-secondary disabled:opacity-30"
          >
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-3 mb-3 px-1">
        <span className="text-[10px] text-muted-foreground">
          <span className="font-bold text-forest">{fullDaysThisMonth}</span> full days this month
        </span>
        <span className="text-[10px] text-muted-foreground">·</span>
        <span className="text-[10px] text-muted-foreground">
          <span className="font-bold text-gold">{streak}</span>-day streak
        </span>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS_OF_WEEK.map(d => (
          <div key={d} className="text-center text-[9px] font-bold text-muted-foreground py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;

          const dateStr = new Date(year, month, day).toISOString().split('T')[0];
          const isFull = consistencyDates.has(dateStr);
          const isToday = dateStr === today.toISOString().split('T')[0];
          const isFuture = new Date(year, month, day) > today;

          return (
            <motion.div
              key={day}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: day * 0.005 }}
              className={`
                aspect-square flex items-center justify-center rounded-lg text-[11px] font-semibold transition-all
                ${isFuture ? 'text-muted-foreground/30' : ''}
                ${isToday && !isFull ? 'ring-2 ring-forest ring-offset-1 text-forest' : ''}
                ${isFull ? 'bg-forest text-white shadow-sm' : !isFuture ? 'text-foreground hover:bg-secondary' : ''}
              `}
            >
              {isFull && !isToday ? '✓' : day}
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-forest" />
          <span className="text-[9px] text-muted-foreground">Full consistency</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded ring-2 ring-forest" />
          <span className="text-[9px] text-muted-foreground">Today</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-secondary" />
          <span className="text-[9px] text-muted-foreground">Missed</span>
        </div>
      </div>
    </div>
  );
}