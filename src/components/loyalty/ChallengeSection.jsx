import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Zap, Trophy, CheckCircle2, Lock, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CHALLENGES = [
  {
    id: '30day-consistency',
    name: '30-Day Consistency Challenge',
    emoji: '🔥',
    description: 'Take all your active supplements every day for 30 days without skipping.',
    bonusPoints: 500,
    durationDays: 30,
    color: 'from-orange-500 to-red-500',
  },
  {
    id: '30day-energy',
    name: 'Energy Optimizer',
    emoji: '⚡',
    description: 'Check in your energy supplements daily for 30 days and unlock a power boost reward.',
    bonusPoints: 350,
    durationDays: 30,
    color: 'from-gold to-yellow-400',
  },
  {
    id: '30day-sleep',
    name: 'Sleep Master',
    emoji: '🌙',
    description: 'Maintain your sleep supplement routine for 30 straight days.',
    bonusPoints: 300,
    durationDays: 30,
    color: 'from-indigo-500 to-purple-500',
  },
];

export default function ChallengeSection({ profile, onProfileUpdate }) {
  const [joining, setJoining] = useState(null);
  const [claiming, setClaiming] = useState(null);

  const activeChallenges = profile?.activeChallenges || [];

  const getJoinedChallenge = (id) => activeChallenges.find(c => c.id === id);

  const getDaysLeft = (challenge) => {
    if (!challenge?.startDate) return 30;
    const start = new Date(challenge.startDate);
    const now = new Date();
    const elapsed = Math.floor((now - start) / (1000 * 60 * 60 * 24));
    return Math.max(0, 30 - elapsed);
  };

  const getProgress = (challenge) => {
    if (!challenge) return 0;
    return Math.min(100, Math.round((challenge.daysCompleted || 0) / 30 * 100));
  };

  const handleJoin = async (challengeDef) => {
    setJoining(challengeDef.id);
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ userId: user.id });
      if (!profiles[0]) return;

      const existing = profiles[0].activeChallenges || [];
      if (existing.find(c => c.id === challengeDef.id)) return;

      const newChallenge = {
        id: challengeDef.id,
        name: challengeDef.name,
        startDate: new Date().toISOString().split('T')[0],
        bonusPoints: challengeDef.bonusPoints,
        daysCompleted: 0,
        completed: false,
      };

      const updated = [...existing, newChallenge];
      await base44.entities.UserProfile.update(profiles[0].id, { activeChallenges: updated });
      onProfileUpdate({ ...profiles[0], activeChallenges: updated });
    } catch (e) {
      console.error(e);
    }
    setJoining(null);
  };

  const handleClaim = async (challengeDef) => {
    setClaiming(challengeDef.id);
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ userId: user.id });
      if (!profiles[0]) return;

      const existing = profiles[0].activeChallenges || [];
      const updated = existing.map(c =>
        c.id === challengeDef.id ? { ...c, completed: true, claimed: true } : c
      );

      const newPoints = (profiles[0].loyaltyPoints || 0) + challengeDef.bonusPoints;
      await base44.entities.UserProfile.update(profiles[0].id, {
        activeChallenges: updated,
        loyaltyPoints: newPoints,
      });
      await base44.entities.LoyaltyTransaction.create({
        userId: user.id,
        points: challengeDef.bonusPoints,
        type: 'bonus',
        reason: `Completed: ${challengeDef.name}`,
      });
      onProfileUpdate({ ...profiles[0], activeChallenges: updated, loyaltyPoints: newPoints });
    } catch (e) {
      console.error(e);
    }
    setClaiming(null);
  };

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
      <div className="flex items-center gap-2 mb-1">
        <Trophy className="w-4 h-4 text-gold" />
        <h3 className="font-bold text-sm text-foreground">30-Day Challenges</h3>
        <span className="text-[9px] bg-gold/10 text-gold font-bold px-2 py-0.5 rounded-full ml-auto">Bonus Points</span>
      </div>
      <p className="text-[10px] text-muted-foreground mb-4">Join a challenge, stay consistent, earn big rewards.</p>

      <div className="space-y-3">
        {CHALLENGES.map((def, i) => {
          const joined = getJoinedChallenge(def.id);
          const progress = getProgress(joined);
          const daysLeft = getDaysLeft(joined);
          const isComplete = joined && (joined.daysCompleted || 0) >= 30;
          const isClaimed = joined?.claimed;

          return (
            <motion.div
              key={def.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`rounded-2xl border overflow-hidden ${joined ? 'border-forest/20 bg-forest/5' : 'border-border bg-background'}`}
            >
              <div className="p-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{def.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-xs text-foreground">{def.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{def.description}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] font-bold text-gold">+{def.bonusPoints} pts</span>
                      {joined && !isClaimed && (
                        <span className="text-[10px] text-muted-foreground">· {daysLeft}d left</span>
                      )}
                      {isClaimed && (
                        <span className="text-[10px] font-bold text-green-600">· Reward claimed!</span>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    {!joined ? (
                      <button
                        onClick={() => handleJoin(def)}
                        disabled={joining === def.id}
                        className="flex items-center gap-1 bg-forest text-white text-[10px] font-bold px-3 py-1.5 rounded-xl"
                      >
                        {joining === def.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                        Join
                      </button>
                    ) : isComplete && !isClaimed ? (
                      <button
                        onClick={() => handleClaim(def)}
                        disabled={claiming === def.id}
                        className="flex items-center gap-1 bg-gold text-white text-[10px] font-bold px-3 py-1.5 rounded-xl"
                      >
                        {claiming === def.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trophy className="w-3 h-3" />}
                        Claim!
                      </button>
                    ) : isClaimed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <span className="text-[10px] font-bold text-forest bg-forest/10 px-2 py-1 rounded-xl">Active</span>
                    )}
                  </div>
                </div>

                {/* Progress bar for joined challenges */}
                {joined && !isClaimed && (
                  <div className="mt-2.5">
                    <div className="flex justify-between text-[9px] text-muted-foreground mb-1">
                      <span>{joined.daysCompleted || 0} / 30 days</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-border rounded-full h-1.5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={`h-full rounded-full bg-gradient-to-r ${def.color}`}
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <p className="text-[9px] text-muted-foreground text-center mt-3">
        Challenge progress updates automatically when you check in your daily supplements.
      </p>
    </div>
  );
}