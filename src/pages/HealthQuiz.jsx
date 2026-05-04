import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, ArrowRight, Sparkles, CheckCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const GOALS = ['Energy', 'Stress Relief', 'Better Sleep', 'Immunity Boost', 'Heart Health', 'Weight Management', 'Mental Clarity', 'Muscle Recovery', 'Prostate Health', 'Anti-Aging'];
const ENERGY_LEVELS = [{ v: 'low', l: '😴 Low', s: 'Often tired, need caffeine' }, { v: 'moderate', l: '😊 Moderate', s: 'Some afternoon slumps' }, { v: 'high', l: '⚡ High', s: 'Consistently energized' }];
const LIFESTYLES = [{ v: 'sedentary', l: '🪑 Sedentary', s: 'Mostly desk work' }, { v: 'lightly_active', l: '🚶 Light Activity', s: 'Walks, casual movement' }, { v: 'active', l: '🏃 Active', s: '3-5 workouts/week' }, { v: 'very_active', l: '🏋️ Very Active', s: '6+ workouts/week' }];

const steps = ['Goals', 'Details', 'Lifestyle', 'Result'];

export default function HealthQuiz() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ goals: [], age: '', sleepHours: 7, energyLevel: '', lifestyle: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const toggleGoal = (g) => setAnswers(a => ({
    ...a,
    goals: a.goals.includes(g) ? a.goals.filter(x => x !== g) : [...a.goals, g]
  }));

  const submit = async () => {
    setLoading(true);
    try {
      const user = await base44.auth.me();

      // Ensure UserProfile exists
      const profiles = await base44.entities.UserProfile.filter({ userId: user.id });
      if (profiles.length === 0) {
        await base44.entities.UserProfile.create({ userId: user.id, ...answers });
      } else {
        await base44.entities.UserProfile.update(profiles[0].id, { ...answers });
      }

      const res = await base44.functions.invoke('getHarmonyStackRecommendations', {
        goals: answers.goals,
        sleepHours: answers.sleepHours,
        energyLevel: answers.energyLevel,
        lifestyle: answers.lifestyle,
        age: answers.age
      });
      setResult(res.data);
      setStep(3);
    } catch (e) {
      console.error(e);
      // Fallback result
      setResult({
        stack: [
          { productName: 'Ashwagandha 2100mg', reason: 'Clinically proven to reduce cortisol by 28%', suggestedDose: '2 capsules daily with meals', priority: 'primary' },
          { productName: 'Magnesium Complex', reason: 'Supports over 300 enzymatic reactions, improves sleep quality', suggestedDose: '2 capsules before bed', priority: 'primary' },
          { productName: 'Moringa', reason: 'Packed with 92 nutrients for whole-body nourishment', suggestedDose: '1 capsule with breakfast', priority: 'secondary' }
        ],
        personalizedMessage: "Based on your profile, we've curated your perfect Harmony Stack for optimal wellness."
      });
      setStep(3);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => step > 0 ? setStep(s => s-1) : navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-foreground text-lg">Your Harmony Stack</h1>
          <p className="text-xs text-muted-foreground">AI-powered wellness quiz</p>
        </div>
        <div className="flex items-center gap-1">
          <Sparkles className="w-4 h-4 text-gold" />
        </div>
      </div>

      {/* Progress */}
      {step < 3 && (
        <div className="px-4 mb-4">
          <div className="flex gap-1.5">
            {steps.slice(0, 3).map((s, i) => (
              <div key={s} className={cn('h-1 flex-1 rounded-full transition-all', i <= step ? 'bg-forest' : 'bg-border')} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1.5">{step+1} of 3 — {steps[step]}</p>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="px-4">
          {step === 0 && (
            <div>
              <h2 className="font-bold text-xl text-foreground mb-1">What are your wellness goals?</h2>
              <p className="text-muted-foreground text-sm mb-4">Select all that apply</p>
              <div className="grid grid-cols-2 gap-2">
                {GOALS.map(g => (
                  <button key={g} onClick={() => toggleGoal(g)}
                    className={cn('p-3 rounded-xl border-2 text-sm font-medium text-left transition-all', answers.goals.includes(g) ? 'border-forest bg-forest/5 text-forest' : 'border-border bg-card text-foreground')}
                  >
                    {answers.goals.includes(g) && <span className="mr-1">✓</span>}{g}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-bold text-xl text-foreground mb-1">Tell us about yourself</h2>
                <p className="text-muted-foreground text-sm mb-4">Helps us personalize your stack</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">Age</label>
                <input type="number" min={18} max={100} value={answers.age} onChange={e => setAnswers(a => ({...a, age: e.target.value}))}
                  placeholder="35" className="w-full px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest/30" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">Average Sleep: {answers.sleepHours} hours</label>
                <input type="range" min={4} max={10} step={0.5} value={answers.sleepHours}
                  onChange={e => setAnswers(a => ({...a, sleepHours: +e.target.value}))}
                  className="w-full accent-forest" />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1"><span>4h</span><span>10h</span></div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">Energy Level</label>
                <div className="space-y-2">
                  {ENERGY_LEVELS.map(e => (
                    <button key={e.v} onClick={() => setAnswers(a => ({...a, energyLevel: e.v}))}
                      className={cn('w-full p-3 rounded-xl border-2 text-left transition-all', answers.energyLevel === e.v ? 'border-forest bg-forest/5' : 'border-border bg-card')}
                    >
                      <p className="font-semibold text-sm text-foreground">{e.l}</p>
                      <p className="text-xs text-muted-foreground">{e.s}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-bold text-xl text-foreground mb-1">Your lifestyle?</h2>
              <p className="text-muted-foreground text-sm mb-4">We'll optimize for your activity level</p>
              <div className="space-y-2">
                {LIFESTYLES.map(l => (
                  <button key={l.v} onClick={() => setAnswers(a => ({...a, lifestyle: l.v}))}
                    className={cn('w-full p-4 rounded-2xl border-2 text-left transition-all', answers.lifestyle === l.v ? 'border-forest bg-forest/5' : 'border-border bg-card')}
                  >
                    <p className="font-semibold text-foreground">{l.l}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{l.s}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && result && (
            <div>
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-gold/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-7 h-7 text-gold" />
                </div>
                <h2 className="font-bold text-2xl text-foreground">Your Harmony Stack</h2>
                <p className="text-muted-foreground text-sm mt-1">{result.personalizedMessage}</p>
              </div>
              <div className="space-y-3">
                {result.stack?.map((item, i) => (
                  <div key={i} className={cn('rounded-2xl p-4 border', item.priority === 'primary' ? 'border-forest/20 bg-forest/5' : 'border-border bg-card')}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {item.priority === 'primary' && <span className="text-[9px] font-bold bg-forest text-white px-1.5 py-0.5 rounded-full">CORE</span>}
                          <h3 className="font-bold text-foreground text-sm">{item.productName}</h3>
                        </div>
                        <p className="text-xs text-muted-foreground">{item.reason}</p>
                        <p className="text-[10px] text-forest font-medium mt-1.5">📋 {item.suggestedDose}</p>
                      </div>
                      <CheckCircle className="w-5 h-5 text-forest flex-shrink-0 mt-0.5" />
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate('/shop')} className="w-full mt-5 bg-forest text-white font-bold py-4 rounded-2xl">
                Shop My Stack
              </button>
              <button onClick={() => navigate('/profile')} className="w-full mt-2 bg-secondary text-secondary-foreground font-semibold py-3.5 rounded-2xl">
                Back to Profile
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* CTA */}
      {step < 3 && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 py-3 bg-background/95 backdrop-blur-sm border-t border-border/50">
          <button
            onClick={() => step < 2 ? setStep(s => s+1) : submit()}
            disabled={
              loading ||
              (step === 0 && answers.goals.length === 0) ||
              (step === 1 && (!answers.age || !answers.energyLevel)) ||
              (step === 2 && !answers.lifestyle)
            }
            className="w-full bg-forest text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing your profile…</> :
              step < 2 ? <><span>Continue</span><ArrowRight className="w-4 h-4" /></> : 
              <><Sparkles className="w-4 h-4" /> Generate My Stack</>}
          </button>
        </div>
      )}
    </div>
  );
}