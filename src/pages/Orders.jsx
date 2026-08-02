import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import OrderStatusTracker from '@/components/orders/OrderStatusTracker';
import { useT, fmt } from '@/lib/i18n';

const STATUS_CONFIG = {
  pending: { icon: Clock, color: 'text-orange-500 bg-orange-50', labelKey: 'statusPending' },
  confirmed: { icon: CheckCircle, color: 'text-blue-500 bg-blue-50', labelKey: 'statusConfirmed' },
  processing: { icon: Package, color: 'text-purple-500 bg-purple-50', labelKey: 'statusProcessing' },
  shipped: { icon: Truck, color: 'text-forest bg-sage-light', labelKey: 'statusShipped' },
  out_for_delivery: { icon: Truck, color: 'text-gold bg-gold-light', labelKey: 'statusOutForDelivery' },
  delivered: { icon: CheckCircle, color: 'text-green-600 bg-green-50', labelKey: 'statusDelivered' },
  cancelled: { icon: XCircle, color: 'text-destructive bg-red-50', labelKey: 'statusCancelled' },
};

export default function Orders() {
  const t = useT();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let userId = null;
    const load = async () => {
      try {
        const user = await base44.auth.me();
        userId = user.id;
        const ords = await base44.entities.Order.filter({ userId: user.id }, '-created_date', 50);
        setOrders(ords);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    load();

    const unsubscribe = base44.entities.Order.subscribe((event) => {
      if (event.type === 'create') setOrders(prev => [event.data, ...prev]);
      if (event.type === 'update') setOrders(prev => prev.map(o => o.id === event.id ? event.data : o));
      if (event.type === 'delete') setOrders(prev => prev.filter(o => o.id !== event.id));
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-bold text-xl text-foreground">{t.ordersTitle}</h1>
      </div>

      <div className="px-4">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="shimmer h-24 rounded-2xl mb-3" />)
        ) : orders.length === 0 ? (
          <div className="py-16 text-center">
            <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-semibold text-foreground">{t.noOrders}</p>
            <p className="text-muted-foreground text-sm mt-1 mb-4">{t.noOrdersSub}</p>
            <Link to="/shop" className="bg-forest text-white font-semibold px-5 py-2.5 rounded-xl text-sm">{t.browseShop}</Link>
          </div>
        ) : (
          orders.map(order => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            const StatusIcon = cfg.icon;
            return (
              <Link key={order.id} to={`/orders/${order.id}`} className="block mb-3">
                <div className="bg-card rounded-2xl border border-border p-4 shadow-card hover:shadow-card-hover transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-sm text-foreground">#{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">{fmt(t.itemsCount, { n: order.items?.length, s: order.items?.length !== 1 ? 's' : '' })}</p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${cfg.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      <span className="text-xs font-semibold">{t[cfg.labelKey]}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {order.items?.slice(0, 3).map((item, i) => (
                      <div key={i} className="w-8 h-8 rounded-lg bg-sage-light overflow-hidden">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Package className="w-3 h-3 text-forest/30" /></div>
                        )}
                      </div>
                    ))}
                    {order.items?.length > 3 && <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-[10px] font-bold text-muted-foreground">+{order.items.length - 3}</div>}
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-muted-foreground">{new Date(order.created_date).toLocaleDateString()}</p>
                    <p className="font-bold text-forest">${order.total?.toFixed(2)}</p>
                  </div>
                  {order.status !== 'pending' && order.status !== 'cancelled' && <OrderStatusTracker order={order} />}
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}