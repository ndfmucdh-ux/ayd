import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link, useNavigate } from 'react-router-dom';
import { User, Package, Heart, RefreshCw, Star, ChevronRight, LogOut, Sparkles, ScanLine, TrendingUp } from 'lucide-react';
import LoyaltyProgressBar from '@/components/profile/LoyaltyProgressBar';
import WellnessChart from '@/components/profile/WellnessChart';
import WellnessDashboardWidget from '@/components/home/WellnessDashboardWidget';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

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
        setOrders(ords);
        setSubscriptions(subs);
      } catch (e) {
        navigate('/');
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
          <h1 className="font-bold text-white text-lg">My Profile</h1>
          <button onClick={handleLogout} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
            <LogOut className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
            <User className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-white text-lg">{user?.full_name || 'Guest'}</h2>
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
          { label: 'Orders', value: orders.length },
          { label: 'Points', value: (profile?.loyaltyPoints || 0).toLocaleString() },
          { label: 'Streak', value: `${profile?.streak || 0}d` },
        ].map(({ label, value }) => (
          <div key={label} className="bg-card rounded-2xl p-3 border border-border shadow-card text-center">
            <p className="font-bold text-forest text-base">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Wellness Summary */}
      <div className="px-4 mt-4">
        <WellnessDashboardWidget profile={profile} subscriptions={subscriptions} />
      </div>

      {/* Menu Sections */}
      <div className="px-4 mt-4 space-y-4">
        {/* Wellness */}
        <Section title="Wellness">
          <MenuItem icon={Sparkles} label="My Harmony Stack" sub="AI-personalized recommendations" to="/profile/quiz" />
          <MenuItem icon={ScanLine} label="Barcode Scanner" sub="Check if a supplement fits your stack" to="/scanner" />
          <MenuItem icon={TrendingUp} label="Health Tracker" sub="Energy & sleep vs supplement intake" to="/health-tracker" />
          <MenuItem icon={Heart} label="Wishlist" sub={`${profile?.wishlist?.length || 0} saved items`} to="/profile/wishlist" />
        </Section>

        {/* Orders & Subs */}
        <Section title="Orders & Subscriptions">
          <MenuItem icon={Package} label="Order History" sub={`${orders.length} order${orders.length !== 1 ? 's' : ''}`} to="/orders" />
          <MenuItem icon={RefreshCw} label="My Subscriptions" sub="Manage, pause, or swap" to="/profile/subscriptions" />
        </Section>

        {/* Loyalty */}
        <Section title="Loyalty">
          <MenuItem icon={Star} label="Loyalty Dashboard" sub={`${tier} — ${profile?.loyaltyPoints || 0} points`} to="/profile/loyalty" />
        </Section>

        {/* Wellness Chart */}
        <WellnessChart profile={profile} subscriptions={subscriptions} />

        {/* Recent Orders */}
        {orders.length > 0 && (
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-card mx-0">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-sm text-foreground">Recent Orders</h3>
              <Link to="/orders" className="text-xs text-forest font-semibold">View all</Link>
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