import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, RefreshCw, Pause, Play, X, Clock, Loader2, AlertTriangle, CheckCircle2, Circle, Leaf, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FrequencySelector from '@/components/subscriptions/FrequencySelector';
import DailyCheckIn from '@/components/subscriptions/DailyCheckIn';
import { getTranslation, useLanguage } from '@/lib/i18n';

const TODAY = new Date().toISOString().split('T')[0];

export default function Subscriptions() {
  const navigate = useNavigate();
  const lang = useLanguage();
  const t = getTranslation(lang);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [frequencySub, setFrequencySub] = useState(null);
  const [dailyChecked, setDailyChecked] = useState({});
  const [checkLoading, setCheckLoading] = useState({});

  const load = async () => {
    try {
      const user = await base44.auth.me();
      const s = await base44.entities.Subscription.filter({ userId: user.id }, '-created_date', 20);
      setSubs(s);
      // Initialize daily checked state
      const initial = {};
      s.forEach(sub => { initial[sub.id] = sub.lastCheckinDate === TODAY; });
      setDailyChecked(initial);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const toggleDailyCheck = async (sub) => {
    const isChecked = dailyChecked[sub.id];
    setCheckLoading(prev => ({ ...prev, [sub.id]: true }));
    const newChecked = !isChecked;
    const pillsRemaining = sub.pillsRemaining ?? sub.totalPills ?? 30;
    const dailyDoses = sub.dailyDoses ?? 1;
    await base44.entities.Subscription.update(sub.id, {
      lastCheckinDate: newChecked ? TODAY : null,
      pillsRemaining: newChecked
        ? Math.max(0, pillsRemaining - dailyDoses)
        : Math.min(sub.totalPills ?? 30, pillsRemaining + dailyDoses),
    });
    setDailyChecked(prev => ({ ...prev, [sub.id]: newChecked }));
    setCheckLoading(prev => ({ ...prev, [sub.id]: false }));
  };

  const getLowSupplyWarning = (sub) => {
    if (!sub.pillsRemaining || !sub.dailyDoses) return null;
    const daysLeft = Math.floor(sub.pillsRemaining / (sub.dailyDoses || 1));
    if (daysLeft <= 7) return daysLeft;
    return null;
  };

  useEffect(() => {
    load();
    // Realtime listener
    const unsubscribe = base44.entities.Subscription.subscribe((event) => {
      if (event.type === 'update') setSubs(prev => prev.map(s => s.id === event.id ? event.data : s));
      if (event.type === 'delete') setSubs(prev => prev.filter(s => s.id !== event.id));
    });
    return () => unsubscribe();
  }, []);

  const doAction = async (subId, action) => {
    setActionLoading(subId + action);
    try {
      await base44.functions.invoke('pauseOrSwapSubscription', { subscriptionId: subId, action });
      await load();
    } catch (e) { alert('Action failed. Please try again.'); }
    setActionLoading(null);
  };

  const statusColors = { active: 'text-green-600 bg-green-50', paused: 'text-orange-500 bg-orange-50', cancelled: 'text-muted-foreground bg-secondary' };

  return (
    <div className="min-h-screen bg-background pb-8">
      {frequencySub && (
        <FrequencySelector
          sub={frequencySub}
          onUpdated={load}
          onClose={() => setFrequencySub(null)}
        />
      )}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-bold text-xl text-foreground">My Subscriptions</h1>
      </div>

      <div className="px-4">
        {loading ? (
          Array(2).fill(0).map((_, i) => <div key={i} className="shimmer h-32 rounded-2xl mb-3" />)
        ) : subs.length === 0 ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-semibold text-foreground">No active subscriptions</p>
            <p className="text-muted-foreground text-sm mt-1 mb-4">Subscribe to save 15% on every order</p>
          </div>
        ) : (
          subs.map(sub => (
            <div key={sub.id} className={`bg-card rounded-2xl border p-4 mb-3 shadow-card ${getLowSupplyWarning(sub) !== null ? 'border-orange-300' : 'border-border'}`}>
            {/* Low supply warning */}
            {getLowSupplyWarning(sub) !== null && (
              <div className="flex items-center gap-2 bg-orange-50 rounded-xl px-3 py-2 mb-3 border border-orange-200">
                <AlertTriangle className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                <p className="text-xs font-semibold text-orange-600">
                  {t.lowSupplyAlert}: ~{getLowSupplyWarning(sub)} {t.daysLeft} · {sub.pillsRemaining} {t.pillsRemaining}
                </p>
              </div>
            )}

            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                {sub.productImage ? <img src={sub.productImage} alt={sub.productName} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Leaf className="w-6 h-6 text-forest/40" /></div>}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm text-foreground">{sub.productName}</h3>
                <p className="text-xs text-muted-foreground capitalize">{sub.interval} · ${sub.price?.toFixed(2)}/delivery</p>
                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 capitalize ${statusColors[sub.status]}`}>{sub.status}</span>
              </div>
              <div className="text-right">
                {sub.nextBillingDate && <p className="text-[10px] text-muted-foreground">Next: {new Date(sub.nextBillingDate).toLocaleDateString()}</p>}
                {/* Daily toggle */}
                {sub.status === 'active' && (
                  <button
                    onClick={() => toggleDailyCheck(sub)}
                    disabled={!!checkLoading[sub.id]}
                    className={`mt-1.5 flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      dailyChecked[sub.id]
                        ? 'bg-forest/10 text-forest border border-forest/20'
                        : 'bg-secondary text-muted-foreground border border-border hover:border-forest/30'
                    }`}
                  >
                    {checkLoading[sub.id]
                      ? <Loader2 className="w-3 h-3 animate-spin" />
                      : dailyChecked[sub.id]
                        ? <CheckCircle2 className="w-3 h-3" />
                        : <Circle className="w-3 h-3" />
                    }
                    {dailyChecked[sub.id] ? <span className="flex items-center gap-1">Taken <Check className="w-3 h-3" strokeWidth={3} /></span> : 'Take today'}
                  </button>
                )}
              </div>
            </div>

              {sub.status === 'active' && (
                <DailyCheckIn sub={sub} onUpdated={load} />
              )}

              {sub.status !== 'cancelled' && (
                <div className="flex gap-2">
                  {sub.status === 'active' ? (
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => doAction(sub.id, 'pause')}
                          disabled={!!actionLoading}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-secondary"
                        >
                          {actionLoading === sub.id + 'pause' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Pause className="w-3 h-3" />}
                          Pause
                        </button>
                      </div>
                      <button
                        onClick={() => doAction(sub.id, 'pauseMonth')}
                        disabled={!!actionLoading}
                        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-orange-50 border border-orange-200 text-xs font-semibold text-orange-600 hover:bg-orange-100"
                      >
                        {actionLoading === sub.id + 'pauseMonth' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Pause className="w-3 h-3" />}
                        ⏸ Pause for a Month
                      </button>
                    </div>
                  ) : sub.status === 'paused' ? (
                    <button
                      onClick={() => doAction(sub.id, 'resume')}
                      disabled={!!actionLoading}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-forest/30 bg-forest/5 text-xs font-semibold text-forest"
                    >
                      {actionLoading === sub.id + 'resume' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                      Resume
                    </button>
                  ) : null}
                  <button
                    onClick={() => setFrequencySub(sub)}
                    disabled={!!actionLoading}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-secondary"
                  >
                    <Clock className="w-3 h-3" /> Frequency
                  </button>
                  <button
                    onClick={() => doAction(sub.id, 'cancel')}
                    disabled={!!actionLoading}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-destructive/20 text-xs font-semibold text-destructive hover:bg-destructive/5"
                  >
                    {actionLoading === sub.id + 'cancel' ? <Loader2 className="w-3 h-3 animate-spin" /> : <X className="w-3 h-3" />}
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}