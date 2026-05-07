import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock, Tag, Zap, Moon, Shield, Heart, Star } from 'lucide-react';

const MILESTONE_REWARDS = [
  {
    id: 'first_week',
    label: '7-Day Streak',
    description: 'Take supplements 7 days in a row',
    requiredStreak: 7,
    discount: 5,
    code: 'STREAK7',
    icon: Zap,
    color: 'text-yellow-600 bg-yellow-50',
  },
  {
    id: 'two_weeks',
    label: '14-Day Streak',
    description: 'Maintain consistency for 2 weeks',
    requiredStreak: 14,
    discount: 10,
    code: 'STREAK14',
    icon: Moon,
    color: 'text-blue-600 bg-blue-50',
  },
  {
    id: 'month_warrior',
    label: '30-Day Warrior',
    description: 'A full month of daily check-ins',
    requiredStreak: 30,
    discount: 15,
    code: 'WARRIOR30',
    icon: Shield,
    color: 'text-purple-600 bg-purple-50',
  },
  {
    id: 'silver_tier',
    label: 'Silver Member',
    description: 'Reach Silver loyalty tier (500 pts)',
    requiredPoints: 500,
    discount: 10,
    code: 'SILVER10',
    icon: Star,
    color: 'text-slate-600 bg-slate-100',
  },
  {
    id: 'gold_tier',
    label: 'Gold Member',
    description: 'Reach Gold loyalty tier (2,000 pts)',
    requiredPoints: 2000,
    discount: 20,
    code: 'GOLD20',
    icon: Star,
    color: 'text-amber-600 bg-amber-50',
  },
  {
    id: 'wellness_champion',
    label: 'Wellness Champion',
    description: 'Reach Platinum tier (5,000 pts)',
    requiredPoints: 5000,
    discount: 25,
    code: 'PLATINUM25',
    icon: Heart,
    color: 'text-red-600 bg-red-50',
  },
];

function isUnlocked(reward, streak, points) {
  if (reward.requiredStreak && streak >= reward.requiredStreak) return true;
  if (reward.requiredPoints && points >= reward.requiredPoints) return true;
  return false;
}

function getProgress(reward, streak, points) {
  if (reward.requiredStreak) return Math.min(100, Math.round((streak / reward.requiredStreak) * 100));
  if (reward.requiredPoints) return Math.min(100, Math.round((points / reward.requiredPoints) * 100));
  return 0;
}

export default function MilestoneRewards({ streak = 0, points = 0 }) {
  const [copied, setCopied] = useState(null);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      <div className="flex items-center gap-2 mb-1">
        <Tag className="w-4 h-4 text-forest" />
        <h3 className="font-bold text-sm text-foreground">Milestone Rewards</h3>
      </div>
      <p className="text-[10px] text-muted-foreground mb-4">Unlock exclusive discount codes by hitting health milestones</p>

      <div className="space-y-3">
        {MILESTONE_REWARDS.map((reward, i) => {
          const unlocked = isUnlocked(reward, streak, points);
          const progress = getProgress(reward, streak, points);
          const Icon = reward.icon;
          return (
            <motion.div
              key={reward.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`rounded-xl border p-3 transition-all ${unlocked ? 'border-forest/20 bg-forest/5' : 'border-border bg-background'}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${reward.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={`text-xs font-bold ${unlocked ? 'text-forest' : 'text-foreground'}`}>{reward.label}</p>
                    {unlocked
                      ? <Unlock className="w-3.5 h-3.5 text-forest" />
                      : <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                    }
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{reward.description}</p>

                  {!unlocked && (
                    <div className="mt-2">
                      <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-forest to-gold"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                      <p className="text-[9px] text-muted-foreground mt-0.5">{progress}% complete</p>
                    </div>
                  )}

                  {unlocked && (
                    <button
                      onClick={() => copyCode(reward.code)}
                      className="mt-2 flex items-center gap-2 bg-forest text-white text-[10px] font-bold px-3 py-1 rounded-lg"
                    >
                      <Tag className="w-3 h-3" />
                      {copied === reward.code ? '✓ Copied!' : `${reward.discount}% OFF · ${reward.code}`}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}