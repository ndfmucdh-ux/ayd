import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Circle, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTranslation, useLanguage } from '@/lib/i18n';

const TODAY = new Date().toISOString().split('T')[0];

export default function DailySupplementChecklist({ subscriptions, onCheckInChange }) {
  const lang = useLanguage();
  const t = getTranslation(lang);
  const [checked, setChecked] = useState({});
  const [loading, setLoading] = useState({});

  // Initialize checked state from subscriptions' lastCheckinDate
  useEffect(() => {
    const initial = {};
    subscriptions.forEach(sub => {
      initial[sub.id] = sub.lastCheckinDate === TODAY;
    });
    setChecked(initial);
  }, [subscriptions]);

  const toggle = async (sub) => {
    const isChecked = checked[sub.id];
    setLoading(prev => ({ ...prev, [sub.id]: true }));

    const newChecked = !isChecked;
    const pillsRemaining = sub.pillsRemaining ?? sub.totalPills ?? 30;
    const dailyDoses = sub.dailyDoses ?? 1;

    const updates = {
      lastCheckinDate: newChecked ? TODAY : null,
      pillsRemaining: newChecked
        ? Math.max(0, pillsRemaining - dailyDoses)
        : Math.min(sub.totalPills ?? 30, pillsRemaining + dailyDoses),
    };

    await base44.entities.Subscription.update(sub.id, updates);

    setChecked(prev => ({ ...prev, [sub.id]: newChecked }));
    setLoading(prev => ({ ...prev, [sub.id]: false }));

    if (onCheckInChange) onCheckInChange(sub.id, newChecked);
  };

  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const checkedCount = activeSubs.filter(s => checked[s.id]).length;
  const allDone = activeSubs.length > 0 && checkedCount === activeSubs.length;

  if (activeSubs.length === 0) return null;

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gold/10 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-gold" />
          </div>
          <div>
            <p className="font-bold text-sm text-foreground">{t.todaysSupplements}</p>
            <p className="text-[10px] text-muted-foreground">{t.checkOffTaken}</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          {allDone ? (
            <motion.span
              key="done"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[10px] font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full"
            >
              {t.allDone}
            </motion.span>
          ) : (
            <motion.span
              key="count"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[10px] font-semibold text-muted-foreground"
            >
              {checkedCount}/{activeSubs.length}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-border rounded-full h-1 mb-4 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-forest to-gold"
          initial={{ width: 0 }}
          animate={{ width: activeSubs.length > 0 ? `${(checkedCount / activeSubs.length) * 100}%` : '0%' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Supplement list */}
      <div className="space-y-2">
        {activeSubs.map(sub => {
          const isChecked = checked[sub.id];
          const isLoading = loading[sub.id];
          return (
            <motion.button
              key={sub.id}
              onClick={() => !isLoading && toggle(sub)}
              disabled={isLoading}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-200 text-left ${
                isChecked
                  ? 'border-forest/20 bg-forest/5'
                  : 'border-border bg-background hover:border-forest/20'
              }`}
            >
              {/* Checkbox icon */}
              <div className="flex-shrink-0">
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-forest/30 border-t-forest rounded-full animate-spin" />
                ) : isChecked ? (
                  <CheckCircle2 className="w-5 h-5 text-forest" />
                ) : (
                  <Circle className="w-5 h-5 text-muted-foreground/40" />
                )}
              </div>

              {/* Product image */}
              <div className="w-8 h-8 rounded-lg bg-sage-light overflow-hidden flex-shrink-0">
                {sub.productImage
                  ? <img src={sub.productImage} alt={sub.productName} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-sm">🌿</div>}
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold truncate transition-colors ${isChecked ? 'text-forest' : 'text-foreground'}`}>
                  {sub.productName}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {sub.dailyDoses ?? 1} dose{(sub.dailyDoses ?? 1) > 1 ? 's' : ''} / day
                </p>
              </div>

              {/* Boost tag */}
              <AnimatePresence>
                {isChecked && (
                  <motion.span
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    className="text-[9px] font-bold text-gold bg-gold/10 px-1.5 py-0.5 rounded-full flex-shrink-0"
                  >
                    +Energy
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {allDone && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-xs text-forest font-semibold mt-3 pt-3 border-t border-border"
        >
          {t.greatJob}
        </motion.p>
      )}
    </div>
  );
}