import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, Star, Flame, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TierBadges from '@/components/loyalty/TierBadges';
import ReorderButton from '@/components/loyalty/ReorderButton';
import MilestoneRewards from '@/components/loyalty/MilestoneRewards';
import ChallengeSection from '@/components/loyalty/ChallengeSection';

const TIERS = [
  { name: 'Bronze', min: 0, max: 499, color: 'from-amber-600 to-amber-400', bg: 'bg-amber-50', text: 'text-amber-700' },
  { name: 'Silver', min: 500, max: 1999, color: 'from-slate-500 to-slate-400', bg: 'bg-slate-100', text: 'text-slate-600' },
  { name: 'Gold', min: 2000, max: 4999, color: 'from-gold to-yellow-400', bg: 'bg-yellow-50', text: 'text-yellow-700' },
  { name: 'Platinum', min: 5000, max: Infinity, color: 'from-purple-600 to-purple-400', bg: 'bg-purple-50', text: 'text-purple-700' },
];

export default function LoyaltyDashboard() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const u = await base44.auth.me();
        setUserId(u?.id);
        const [loyaltyRes, profiles] = await Promise.all([
          base44.functions.invoke('getUserLoyaltyStatus', {}),
          base44.entities.UserProfile.filter({ userId: u.id }),
        ]);
        setStatus(loyaltyRes.data);
        setProfile(profiles[0] || null);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    load();
  }, []);

  const currentTier = TIERS.find(t => t.name === status?.tier) || TIERS[0];
  const nextTier = TIERS.find(t => t.min > (status?.points || 0));

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-bold text-xl text-foreground">Loyalty</h1>
      </div>

      {loading ? (
        <div className="p-4 space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="shimmer h-24 rounded-2xl" />)}</div>
      ) : (
        <div className="px-4 space-y-4">
          {/* Tier Card */}
          <div className={`rounded-3xl bg-gradient-to-br ${currentTier.color} p-5 text-white`}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-white/70 text-xs uppercase tracking-widest">Your Tier</p>
                <h2 className="font-bold text-3xl">{currentTier.name}</h2>
              </div>
              <div className="text-right">
                <p className="text-white/70 text-xs">Points Balance</p>
                <p className="font-bold text-2xl">{(status?.points || 0).toLocaleString()}</p>
              </div>
            </div>
            {nextTier && (
              <div>
                <div className="flex justify-between text-xs text-white/70 mb-1">
                  <span>{status?.tier}</span>
                  <span>{nextTier.name} — {status?.pointsToNextTier} pts to go</span>
                </div>
                <div className="w-full bg-white/30 rounded-full h-2">
                  <div className="bg-white h-2 rounded-full transition-all" style={{ width: `${status?.tierProgress || 0}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Quick Reorder */}
          {userId && <ReorderButton userId={userId} />}

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2">
            <StatCard icon={Flame} label="Streak" value={`${status?.streak || 0}d`} color="text-orange-500 bg-orange-50" />
            <StatCard icon={Star} label="Tier" value={currentTier.name} color="text-gold bg-yellow-50" />
            <StatCard icon={TrendingUp} label="Earned" value={`${(status?.points || 0).toLocaleString()}`} color="text-forest bg-sage-light" />
          </div>

          {/* 30-Day Challenges */}
          <ChallengeSection
            profile={profile}
            onProfileUpdate={(updated) => setProfile(updated)}
          />

          {/* Milestone Rewards */}
          <MilestoneRewards streak={status?.streak || 0} points={status?.points || 0} />

          {/* Tier Badges */}
          <TierBadges currentTier={currentTier.name} points={status?.points || 0} />

          {/* How to Earn */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
            <h3 className="font-bold text-sm text-foreground mb-3">How to Earn Points</h3>
            {[
              { icon: '🛒', label: 'Every $1 spent', pts: '1 pt' },
              { icon: '📅', label: 'Daily check-in', pts: '5–50 pts' },
              { icon: '👥', label: 'Refer a friend', pts: '500 pts' },
              { icon: '⭐', label: 'Write a review', pts: '25 pts' },
              { icon: '🧬', label: 'Complete health quiz', pts: '100 pts' },
            ].map(({ icon, label, pts }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{icon}</span>
                  <span className="text-sm text-foreground">{label}</span>
                </div>
                <span className="text-xs font-bold text-forest">{pts}</span>
              </div>
            ))}
          </div>

          {/* Recent Transactions */}
          {status?.recentTransactions?.length > 0 && (
            <div className="bg-card rounded-2xl border border-border p-4 shadow-card">
              <h3 className="font-bold text-sm text-foreground mb-2">Recent Activity</h3>
              {status.recentTransactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                  <div>
                    <p className="text-xs font-medium text-foreground">{tx.reason}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{tx.type}</p>
                  </div>
                  <span className={`text-sm font-bold ${tx.type === 'redeemed' ? 'text-destructive' : 'text-green-600'}`}>
                    {tx.type === 'redeemed' ? '-' : '+'}{tx.points} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-card rounded-2xl border border-border p-3 text-center shadow-card">
      <div className={`w-8 h-8 rounded-xl ${color} flex items-center justify-center mx-auto mb-1`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="font-bold text-foreground text-sm">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}