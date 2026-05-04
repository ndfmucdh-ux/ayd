import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, RefreshCw, Pause, Play, X, Clock, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FrequencySelector from '@/components/subscriptions/FrequencySelector';
import DailyCheckIn from '@/components/subscriptions/DailyCheckIn';

export default function Subscriptions() {
  const navigate = useNavigate();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [frequencySub, setFrequencySub] = useState(null);

  const load = async () => {
    try {
      const user = await base44.auth.me();
      const s = await base44.entities.Subscription.filter({ userId: user.id }, '-created_date', 20);
      setSubs(s);
    } catch (e) { console.error(e); }
    setLoading(false);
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
            <div key={sub.id} className="bg-card rounded-2xl border border-border p-4 mb-3 shadow-card">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                  {sub.productImage ? <img src={sub.productImage} alt={sub.productName} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">🌿</div>}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-foreground">{sub.productName}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{sub.interval} · ${sub.price?.toFixed(2)}/delivery</p>
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 capitalize ${statusColors[sub.status]}`}>{sub.status}</span>
                </div>
                <div className="text-right">
                  {sub.nextBillingDate && <p className="text-[10px] text-muted-foreground">Next: {new Date(sub.nextBillingDate).toLocaleDateString()}</p>}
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