import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSupplementNotifications } from '@/hooks/useSupplementNotifications';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, TrendingUp, Zap, Moon, Activity, Download, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getTranslation, useLanguage } from '@/lib/i18n';
import DailySupplementChecklist from '@/components/tracker/DailySupplementChecklist';
import MilestoneBadges from '@/components/tracker/MilestoneBadges';
import GoalProgressWidget from '@/components/tracker/GoalProgressWidget';
import ConsistencyCalendar from '@/components/tracker/ConsistencyCalendar';
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';

const ENERGY_MAP = { low: 3, moderate: 6, high: 9 };
const TODAY = new Date().toISOString().split('T')[0];

// Build 30-day daily data. Each day reflects supplement check-in status and simulated energy/sleep trends.
function build30DayData(profile, subscriptions, todayCheckedCount = 0) {
  const days = 30;
  const now = new Date();
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const subCount = activeSubs.length;
  const baseEnergy = ENERGY_MAP[profile?.energyLevel] ?? 5;
  const baseSleep = profile?.sleepHours ?? 6.5;
  const todayBoost = subCount > 0 ? (todayCheckedCount / subCount) * 1.8 : 0;

  return Array.from({ length: days }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (days - 1 - i));
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayProgress = i / (days - 1);
    const subsBoost = subCount * 0.15 * dayProgress;
    const noise = () => (Math.random() - 0.5) * 1.0;
    const isToday = i === days - 1;

    // Simulate daily check-in: more recent days have higher adherence
    const adherence = Math.min(1, Math.max(0, dayProgress * 0.8 + Math.random() * 0.3));
    const supplementIntake = subCount > 0
      ? Math.round(adherence * subCount * (isToday ? (todayCheckedCount / Math.max(subCount, 1)) : 1) * 10) / 10
      : 0;

    return {
      day: label,
      energy: Math.min(10, Math.max(1, parseFloat((baseEnergy + subsBoost + noise() + (isToday ? todayBoost : 0)).toFixed(1)))),
      sleep: Math.min(9, Math.max(4, parseFloat((baseSleep + subsBoost * 0.5 + noise() * 0.4).toFixed(1)))),
      supplements: isToday ? todayCheckedCount : supplementIntake,
    };
  });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-card text-xs space-y-1 min-w-[130px]">
      <p className="font-bold text-foreground mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium flex items-center justify-between gap-3">
          <span>{p.name}</span>
          <span className="font-bold">
            {p.value}{p.dataKey === 'sleep' ? 'h' : p.dataKey === 'supplements' ? ' taken' : '/10'}
          </span>
        </p>
      ))}
    </div>
  );
};

// Chart toggle tabs
const VIEWS = ['Energy', 'Sleep', 'Combined'];

export default function HealthTracker() {
  const navigate = useNavigate();
  const lang = useLanguage();
  const t = getTranslation(lang);
  const [profile, setProfile] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayCheckedCount, setTodayCheckedCount] = useState(0);
  const [activeView, setActiveView] = useState('Combined');
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );

  useSupplementNotifications(subscriptions, profile?.reminderTime || '09:00', profile?.automationPrefs);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await base44.auth.me();
        const [profiles, subs] = await Promise.all([
          base44.entities.UserProfile.filter({ userId: user.id }),
          base44.entities.Subscription.filter({ userId: user.id }),
        ]);
        setProfile(profiles[0] || null);
        setSubscriptions(subs);
        const checked = subs.filter(s => s.status === 'active' && s.lastCheckinDate === TODAY).length;
        setTodayCheckedCount(checked);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    load();
  }, []);

  const handleDownloadReport = async () => {
    setGeneratingPDF(true);
    try {
      const res = await base44.functions.invoke('generateHealthReport', {});
      // res.data is arraybuffer via axios — create blob
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AYD-Health-Report-${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).replace(' ', '-')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('Could not generate report. Please try again.');
    }
    setGeneratingPDF(false);
  };

  const handleCheckInChange = useCallback((subId, isChecked) => {
    setTodayCheckedCount(prev => isChecked ? prev + 1 : Math.max(0, prev - 1));
  }, []);

  const data = useMemo(
    () => build30DayData(profile, subscriptions, todayCheckedCount),
    [profile, subscriptions, todayCheckedCount]
  );

  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const latest = data[data.length - 1];
  const earliest = data[0];
  const energyDelta = latest && earliest ? (latest.energy - earliest.energy).toFixed(1) : 0;
  const sleepDelta = latest && earliest ? (latest.sleep - earliest.sleep).toFixed(1) : 0;

  // Show every 5th label to avoid crowding
  const tickInterval = 4;

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-xl text-foreground">{t.healthTrackerTitle}</h1>
          <p className="text-xs text-muted-foreground">30-day daily trend</p>
        </div>
        <button
          onClick={handleDownloadReport}
          disabled={generatingPDF}
          className="flex items-center gap-1.5 bg-forest text-white text-xs font-bold px-3 py-2 rounded-xl disabled:opacity-60"
        >
          {generatingPDF
            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
            : <Download className="w-3.5 h-3.5" />}
          {generatingPDF ? 'Generating…' : 'PDF Report'}
        </button>
      </div>

      {loading ? (
        <div className="p-4 space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="shimmer h-32 rounded-2xl" />)}</div>
      ) : (
        <div className="px-4 space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-card rounded-2xl border border-border p-3 text-center shadow-card">
              <Zap className="w-5 h-5 text-gold mx-auto mb-1" />
              <p className="font-bold text-foreground text-base">{latest?.energy ?? '–'}</p>
              <p className="text-[10px] text-muted-foreground">{t.energyScore}</p>
              <p className={`text-[10px] font-bold mt-0.5 ${Number(energyDelta) >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {Number(energyDelta) >= 0 ? '+' : ''}{energyDelta} trend
              </p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-3 text-center shadow-card">
              <Moon className="w-5 h-5 text-forest mx-auto mb-1" />
              <p className="font-bold text-foreground text-base">{latest?.sleep ?? '–'}h</p>
              <p className="text-[10px] text-muted-foreground">{t.sleep}</p>
              <p className={`text-[10px] font-bold mt-0.5 ${Number(sleepDelta) >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {Number(sleepDelta) >= 0 ? '+' : ''}{sleepDelta}h trend
              </p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-3 text-center shadow-card">
              <Activity className="w-5 h-5 text-purple-500 mx-auto mb-1" />
              <p className="font-bold text-foreground text-base">{todayCheckedCount}/{activeSubs.length}</p>
              <p className="text-[10px] text-muted-foreground">{t.activeSubs}</p>
              <p className="text-[10px] font-bold mt-0.5 text-forest">today</p>
            </div>
          </div>

          {/* Push Notification Enable Banner */}
          {notifPermission !== 'granted' && notifPermission !== 'denied' && (
            <div className="bg-forest/5 border border-forest/20 rounded-2xl p-3 flex items-center gap-3">
              <span className="text-xl">🔔</span>
              <div className="flex-1">
                <p className="text-xs font-bold text-forest">Enable daily reminders</p>
                <p className="text-[10px] text-muted-foreground">Get notified when it's time to take your supplements</p>
              </div>
              <button
                onClick={() => Notification.requestPermission().then(p => setNotifPermission(p))}
                className="bg-forest text-white text-[10px] font-bold px-3 py-1.5 rounded-xl flex-shrink-0"
              >
                Enable
              </button>
            </div>
          )}
          {notifPermission === 'granted' && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-3 flex items-center gap-2">
              <span className="text-base">✅</span>
              <p className="text-xs font-semibold text-green-700">Daily supplement reminders are active at {profile?.reminderTime || '9:00 AM'}</p>
            </div>
          )}

          {/* Goal Progress */}
          <GoalProgressWidget
            profile={profile}
            activeSubs={activeSubs}
            todayCheckedCount={todayCheckedCount}
          />

          {/* Milestone Badges */}
          <MilestoneBadges
            streak={profile?.streak || 0}
            todayCheckedCount={todayCheckedCount}
            totalSubs={activeSubs.length}
          />

          {/* Monthly Consistency Calendar */}
          <ConsistencyCalendar
            subscriptions={subscriptions}
            streak={profile?.streak || 0}
          />

          {/* Daily Checklist — drives chart data */}
          <DailySupplementChecklist
            subscriptions={subscriptions}
            onCheckInChange={handleCheckInChange}
          />

          {/* Interactive Chart */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-forest" />
                <p className="font-bold text-sm text-foreground">30-Day Health Trends</p>
              </div>
              {/* View toggle */}
              <div className="flex bg-secondary rounded-xl p-0.5 gap-0.5">
                {VIEWS.map(v => (
                  <button
                    key={v}
                    onClick={() => setActiveView(v)}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all ${
                      activeView === v ? 'bg-forest text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mb-4">
              {activeView === 'Energy' && 'Energy score /10 — updated as you check in supplements'}
              {activeView === 'Sleep' && 'Sleep hours per night — goal: 8h'}
              {activeView === 'Combined' && 'Energy, sleep & supplement intake over 30 days'}
            </p>

            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(138 18% 88%)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 8, fill: 'hsl(161 20% 45%)' }}
                  tickLine={false}
                  axisLine={false}
                  interval={tickInterval}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: 'hsl(161 20% 45%)' }}
                  tickLine={false}
                  axisLine={false}
                  domain={activeView === 'Sleep' ? [4, 10] : [0, 10]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '8px' }} />

                {/* Supplement intake as soft bars (always show in Combined) */}
                {(activeView === 'Combined') && activeSubs.length > 0 && (
                  <Bar dataKey="supplements" name="Supplements" fill="hsl(161 79% 14%)" opacity={0.15} radius={[2,2,0,0]} />
                )}

                {(activeView === 'Energy' || activeView === 'Combined') && (
                  <Line
                    type="monotone"
                    dataKey="energy"
                    name="Energy /10"
                    stroke="hsl(42 80% 46%)"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4, fill: 'hsl(42 80% 46%)' }}
                  />
                )}
                {(activeView === 'Sleep' || activeView === 'Combined') && (
                  <Line
                    type="monotone"
                    dataKey="sleep"
                    name="Sleep (h)"
                    stroke="hsl(161 79% 14%)"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4, fill: 'hsl(161 79% 14%)' }}
                  />
                )}

                {activeView === 'Energy' && (
                  <ReferenceLine y={7} stroke="hsl(138 18% 68%)" strokeDasharray="4 4"
                    label={{ value: 'Goal', position: 'right', fontSize: 9, fill: 'hsl(161 20% 45%)' }}
                  />
                )}
                {(activeView === 'Sleep' || activeView === 'Combined') && (
                  <ReferenceLine y={8} stroke="hsl(42 80% 46%)" strokeDasharray="4 4"
                    label={{ value: '8h', position: 'right', fontSize: 9, fill: 'hsl(161 20% 45%)' }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>

            {activeSubs.length > 0 && (
              <p className="text-[10px] text-muted-foreground text-center mt-2 bg-sage-light rounded-xl py-1.5 px-3">
                ✓ Check in your supplements above to boost today's energy score in real time
              </p>
            )}
          </div>

          {/* Active Supplements */}
          {activeSubs.length > 0 && (
            <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
              <p className="font-bold text-sm text-foreground mb-3">Active Supplement Inputs</p>
              {activeSubs.map(sub => {
                const daysLeft = sub.pillsRemaining && sub.dailyDoses
                  ? Math.floor(sub.pillsRemaining / sub.dailyDoses)
                  : null;
                return (
                  <div key={sub.id} className="flex items-center gap-3 py-2 border-b border-border last:border-b-0">
                    <div className="w-8 h-8 rounded-lg bg-sage-light overflow-hidden flex-shrink-0">
                      {sub.productImage
                        ? <img src={sub.productImage} alt={sub.productName} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-sm">🌿</div>}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-foreground">{sub.productName}</p>
                      <p className="text-[10px] text-muted-foreground capitalize">{sub.interval} delivery</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Active</span>
                      {daysLeft !== null && (
                        <p className={`text-[9px] mt-0.5 font-semibold ${daysLeft <= 7 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                          ~{daysLeft}d left
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeSubs.length === 0 && (
            <div className="bg-sage-light rounded-2xl p-4 text-center border border-border">
              <p className="text-sm font-semibold text-forest mb-1">No supplements being tracked</p>
              <p className="text-xs text-muted-foreground">Subscribe to products to start tracking your health progress</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}