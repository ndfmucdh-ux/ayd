import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link, useNavigate } from 'react-router-dom';
import { User, Package, Heart, RefreshCw, Star, ChevronRight, LogOut, Sparkles, ScanLine, TrendingUp, Clock } from 'lucide-react';
import { getTranslation, useLanguage } from '@/lib/i18n';
import LoyaltyProgressBar from '@/components/profile/LoyaltyProgressBar';
import WellnessChart from '@/components/profile/WellnessChart';
import WellnessDashboardWidget from '@/components/home/WellnessDashboardWidget';
import AutomationSettings from '@/components/profile/AutomationSettings';
import ConsistencyStreakWidget from '@/components/profile/ConsistencyStreakWidget';
import GoalRings from '@/components/profile/GoalRings';
import HealthBadges from '@/components/profile/HealthBadges';
import SubscriptionEmblems from '@/components/profile/SubscriptionEmblems';
import { useLowSupplyAutoAdd } from '@/hooks/useLowSupplyAutoAdd';
import { useCart } from '@/hooks/useCart';

export default function Profile() {
  const navigate = useNavigate();
  const lang = useLanguage();
  const t = getTranslation(lang);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  // Auto-add low supply supplements to cart based on user prefs
  useLowSupplyAutoAdd(subscriptions, profile?.automationPrefs, addItem);

  useEffect(() => {
    const load = async () => {
      try {
        const u = await base44.auth.me();
        setUser(u);
        const [profiles, ords, subs] = await Promise.all([
          base44.entities.UserProfile.filter({ userId: u.id }),
          base44.entities.Order.filter({ userId: u.id }, '-created_date', 3),
          base44.entities.Subscription.filter({ userId: u.id })
        ]);
        setProfile(profiles[0] || null);
        setProfileId(profiles[0]?.id || null);
        setOrders(ords);
        setSubscriptions(subs);
      } catch (e) {
        base44.auth.redirectToLogin('/profile');
      }
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleLogout = () => base44.auth.logout('/');

  const tierColors = { Bronze: 'text-amber-600', Silver: 'text-slate-500', Gold: 'text-gold', Platinum: 'text-purple-600' };
  const tier = profile?.loyaltyTier || 'Bronze';

  if (loading) return (
    <div className="min-h-screen bg-background p-4 space-y-4">
      {Array(5).fill(0).map((_, i) => <div key={i} className="shimmer h-16 rounded-2xl" />)}
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Profile hero — user info card */}
      <div className="bg-gradient-to-br from-forest to-forest-light px-4 pt-5 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-bold text-white text-lg">{t.myProfile}</h1>
          <button onClick={handleLogout} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
            <LogOut className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
            <User className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-white text-lg">{user?.full_name || t.guest}</h2>
            <p className="text-white/60 text-xs">{user?.email}</p>
            <div className={`inline-flex items-center gap-1 mt-1 text-xs font-bold ${tierColors[tier]}`}>
              <Star className="w-3 h-3 fill-current" />
              {tier} Member · {profile?.loyaltyPoints || 0} pts
            </div>
          </div>
        </div>
      </div>

      {/* Loyalty Progress Bar */}
      <div className="mx-4 -mt-4 mb-0">
        <LoyaltyProgressBar points={profile?.loyaltyPoints || 0} tier={profile?.loyaltyTier || 'Bronze'} />
      </div>

      {/* Quick Stats */}
      <div className="mx-4 mt-0 grid grid-cols-3 gap-2">
        {[
          { label: t.orders, value: orders.length },
          { label: t.loyaltyPoints.split(' ')[0], value: (profile?.loyaltyPoints || 0).toLocaleString() },
          { label: t.streak, value: `${profile?.streak || 0}d` },
        ].map(({ label, value }) => (
          <div key={label} className="bg-card rounded-2xl p-3 border border-border shadow-card text-center">
            <p className="font-bold text-forest text-base">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Consistency Streak + Points Widget */}
      <div className="px-4 mt-3">
        <ConsistencyStreakWidget profile={profile} />
      </div>

      {/* Activity Rings */}
      <div className="px-4 mt-3">
        <GoalRings profile={profile} subscriptions={subscriptions} />
      </div>

      {/* Achievement Badges */}
      <div className="px-4 mt-3">
        <HealthBadges profile={profile} subscriptions={subscriptions} />
      </div>

      {/* Subscription Emblems */}
      <div className="px-4 mt-3">
        <SubscriptionEmblems subscriptions={subscriptions} />
      </div>

      {/* Wellness Summary */}
      <div className="px-4 mt-3">
        <WellnessDashboardWidget profile={profile} subscriptions={subscriptions} />
      </div>

      {/* Menu Sections */}
      <div className="px-4 mt-4 space-y-4">
        {/* Wellness */}
        <Section title={t.wellness}>
          <MenuItem icon={Sparkles} label={t.myHarmonyStack} sub={t.aiPersonalized} to="/profile/quiz" />
          <MenuItem icon={ScanLine} label={t.barcodeScanner} sub={t.checkSupplement} to="/scanner" />
          <MenuItem icon={Clock} label={t.recentScans} sub="View & re-order scanned products" to="/scan-log" />
          <MenuItem icon={TrendingUp} label={t.healthTracker} sub={t.energySleep} to="/health-tracker" />
          <MenuItem icon={Heart} label={t.wishlist} sub={`${profile?.wishlist?.length || 0} ${t.savedItems}`} to="/profile/wishlist" />
        </Section>

        {/* Orders & Subs */}
        <Section title={t.ordersAndSubs}>
          <MenuItem icon={Package} label={t.orderHistory} sub={`${orders.length} order${orders.length !== 1 ? 's' : ''}`} to="/orders" />
          <MenuItem icon={RefreshCw} label={t.mySubscriptions} sub={t.manageSubscriptions} to="/profile/subscriptions" />
        </Section>

        {/* Loyalty */}
        <Section title={t.loyalty}>
          <MenuItem icon={Star} label={t.loyaltyDashboard} sub={`${tier} — ${profile?.loyaltyPoints || 0} ${t.pts}`} to="/profile/loyalty" />
        </Section>

        {/* Automation Settings */}
        {profileId && (
          <AutomationSettings
            profile={profile}
            profileId={profileId}
            onUpdate={(updatedPrefs) => setProfile(p => ({ ...p, automationPrefs: updatedPrefs }))}
          />
        )}

        {/* Wellness Chart */}
        <WellnessChart profile={profile} subscriptions={subscriptions} />

        {/* Recent Orders */}
        {orders.length > 0 && (
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card mx-0">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-sm text-foreground">{t.recentOrders}</h3>
              <Link to="/orders" className="text-xs text-forest font-semibold">{t.viewAll}</Link>
            </div>
            {orders.map(order => (
              <Link key={order.id} to={`/orders/${order.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-secondary/50 border-b border-border last:border-b-0">
                <div>
                  <p className="text-xs font-semibold text-foreground">#{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-[10px] text-muted-foreground capitalize">{order.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-forest">${order.total?.toFixed(2)}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
      <div className="px-4 py-2.5 border-b border-border">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{title}</p>
      </div>
      {children}
    </div>
  );
}

function MenuItem({ icon: Icon, label, sub, to }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-4 py-3.5 hover:bg-secondary/50 border-b border-border last:border-b-0 transition-colors">
      <div className="w-8 h-8 rounded-xl bg-sage-light flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-forest" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground" />
    </Link>
  );
}