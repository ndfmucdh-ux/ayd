import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const INTERVALS = [
  { value: 'monthly', label: 'Monthly', sub: 'Every 30 days' },
  { value: 'bimonthly', label: 'Bi-Monthly', sub: 'Every 60 days' },
  { value: 'quarterly', label: 'Quarterly', sub: 'Every 90 days' },
];

export default function FrequencySelector({ sub, onUpdated, onClose }) {
  const [selected, setSelected] = useState(sub.interval);
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (selected === sub.interval) { onClose(); return; }
    setLoading(true);
    try {
      await base44.functions.invoke('pauseOrSwapSubscription', {
        subscriptionId: sub.id,
        action: 'swap',
        newInterval: selected
      });
      onUpdated();
      onClose();
    } catch (e) {
      alert('Failed to update frequency. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="bg-card w-full max-w-lg rounded-t-3xl p-5" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 bg-border rounded-full mx-auto mb-4" />
        <h3 className="font-bold text-foreground text-base mb-1">Delivery Frequency</h3>
        <p className="text-xs text-muted-foreground mb-4">{sub.productName}</p>

        <div className="space-y-2 mb-5">
          {INTERVALS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setSelected(opt.value)}
              className={cn(
                'w-full flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all',
                selected === opt.value ? 'border-forest bg-forest/5' : 'border-border bg-background hover:border-forest/30'
              )}
            >
              <div className="text-left">
                <p className="font-semibold text-sm text-foreground">{opt.label}</p>
                <p className="text-xs text-muted-foreground">{opt.sub}</p>
              </div>
              {selected === opt.value && <Check className="w-4 h-4 text-forest" />}
            </button>
          ))}
        </div>

        <button
          onClick={save}
          disabled={loading}
          className="w-full bg-forest text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}