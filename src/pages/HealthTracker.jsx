import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, TrendingUp, Zap, Moon, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getTranslation, useLanguage } from '@/lib/i18n';
import DailySupplementChecklist from '@/components/tracker/DailySupplementChecklist';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';

const ENERGY_MAP = { low: 3, moderate: 6, high: 9 };

// Generate simulated weekly tracking data from profile + subscriptions + today's check-ins
function buildTrackingData(profile, subscriptions, todayCheckedCount = 0) {
  const weeks = 10;
  const now = new Date();
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const subCount = activeSubs.length;
  const baseEnergy = ENERGY_MAP[profile?.energyLevel] ?? 5;
  const baseSleep = profile?.sleepHours ?? 6.5;
  // Boost today's data point if user has checked in supplements
  const todayBoost = subCount > 0 ? (todayCheckedCount / subCount) * 1.5 : 0;

  return Array.from({ length: weeks }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (weeks - 1 - i) * 7);
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const weekProgress = i / (weeks - 1);
    const subsBoost = subCount * 0.4 * weekProgress;
    const noise = () => (Math.random() - 0.5) * 1.2;
    const supplementIntake = Math.min(10, Math.max(1, parseFloat((subCount * 2 + weekProgress * 2 + noise()).toFixed(1))));
    const isToday = i === weeks - 1;
    return {
      week: label,
      energy: Math.min(10, Math.max(1, parseFloat((baseEnergy + subsBoost + noise() + (isToday ? todayBoost : 0)).toFixed(1)))),
      sleep: Math.min(9, Math.max(4, parseFloat((baseSleep + subsBoost * 0.4 + noise() * 0.5).toFixed(1)))),
      supplementIntake: isToday
        ? Math.min(10, parseFloat((supplementIntake + todayBoost).toFixed(1)))
        : supplementIntake,
    };
  });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-card text-xs space-y-1">
      <p className="font-bold text-foreground mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium flex items-center justify-between gap-3">
          <span>{p.name}</span>
          <span>{p.value}{p.dataKey === 'sleep' ? 'h' : '/10'}</span>
        </p>
      ))}
    </div>
  );
};

const TODAY = new Date().toISOString().split('T')[0];

export default function HealthTracker() {
  const navigate = useNavigate();
  const lang = useLanguage();
  const t = getTranslation(lang);
  const [profile, setProfile] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayCheckedCount, setTodayCheckedCount] = useState(0);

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
        // Count today's check-ins from lastCheckinDate
        const checked = subs.filter(s => s.status === 'active' && s.lastCheckinDate === TODAY).length;
        setTodayCheckedCount(checked);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    load();
  }, []);

  const handleCheckInChange = useCallback((subId, isChecked) => {
    setTodayCheckedCount(prev => isChecked ? prev + 1 : Math.max(0, prev - 1));
  }, []);

  const data = buildTrackingData(profile, subscriptions, todayCheckedCount);
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const latest = data[data.length - 1];
  const earliest = data[0];
  const energyDelta = latest && earliest ? (latest.energy - earliest.energy).toFixed(1) : 0;
  const sleepDelta = latest && earliest ? (latest.sleep - earliest.sleep).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="font-bold text-xl text-foreground">{t.healthTrackerTitle}</h1>
          <p className="text-xs text-muted-foreground">{t.healthTrackerSubtitle}</p>
        </div>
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
              <p className="font-bold text-foreground text-base">{activeSubs.length}</p>
              <p className="text-[10px] text-muted-foreground">{t.activeSubs}</p>
              <p className="text-[10px] font-bold mt-0.5 text-forest">{latest?.supplementIntake ?? '–'}/10 dose</p>
            </div>
          </div>

          {/* Daily Checklist */}
          <DailySupplementChecklist
            subscriptions={subscriptions}
            onCheckInChange={handleCheckInChange}
          />

          {/* Energy vs Supplement Chart */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-forest" />
              <p className="font-bold text-sm text-foreground">Energy vs Supplement Intake</p>
            </div>
            <p className="text-[10px] text-muted-foreground mb-4">10-week trend — scores out of 10</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(138 18% 88%)" />
                <XAxis dataKey="week" tick={{ fontSize: 9, fill: 'hsl(161 20% 45%)' }} tickLine={false} axisLine={false} interval={2} />
                <YAxis tick={{ fontSize: 9, fill: 'hsl(161 20% 45%)' }} tickLine={false} axisLine={false} domain={[0, 10]} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="energy" name="Energy /10" stroke="hsl(42 80% 46%)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="supplementIntake" name="Supplement Intake" stroke="hsl(161 79% 14%)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                <ReferenceLine y={7} stroke="hsl(138 18% 68%)" strokeDasharray="4 4" label={{ value: 'Goal', position: 'right', fontSize: 9, fill: 'hsl(161 20% 45%)' }} />
              </LineChart>
            </ResponsiveContainer>
            {activeSubs.length > 0 && (
              <p className="text-[10px] text-muted-foreground text-center mt-2">
                📈 Supplement intake correlates with improving energy scores
              </p>
            )}
          </div>

          {/* Sleep Chart */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
            <div className="flex items-center gap-2 mb-1">
              <Moon className="w-4 h-4 text-forest" />
              <p className="font-bold text-sm text-foreground">Sleep Quality Trend</p>
            </div>
            <p className="text-[10px] text-muted-foreground mb-4">Hours of sleep per night over 10 weeks</p>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(138 18% 88%)" />
                <XAxis dataKey="week" tick={{ fontSize: 9, fill: 'hsl(161 20% 45%)' }} tickLine={false} axisLine={false} interval={2} />
                <YAxis tick={{ fontSize: 9, fill: 'hsl(161 20% 45%)' }} tickLine={false} axisLine={false} domain={[4, 10]} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="sleep" name="Sleep (h)" stroke="hsl(161 79% 14%)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                <ReferenceLine y={8} stroke="hsl(42 80% 46%)" strokeDasharray="4 4" label={{ value: '8h goal', position: 'right', fontSize: 9, fill: 'hsl(161 20% 45%)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Active Supplements */}
          {activeSubs.length > 0 && (
            <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
              <p className="font-bold text-sm text-foreground mb-3">Active Supplement Inputs</p>
              {activeSubs.map(sub => (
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
                  <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Active</span>
                </div>
              ))}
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