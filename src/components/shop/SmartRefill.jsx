import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { RefreshCw, ShoppingCart, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { motion } from 'framer-motion';

export default function SmartRefill({ userId }) {
  const { addItem } = useCart();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState({});
  const [added, setAdded] = useState({});

  useEffect(() => {
    if (!userId) return;
    const load = async () => {
      setLoading(true);
      try {
        const [subs, orders] = await Promise.all([
          base44.entities.Subscription.filter({ userId }),
          base44.entities.Order.filter({ userId }, '-created_date', 20),
        ]);

        const activeSubs = subs.filter(s => s.status === 'active');

        // Calculate frequency from order history
        const freqMap = {};
        orders.forEach(order => {
          (order.items || []).forEach(item => {
            if (!freqMap[item.productId]) freqMap[item.productId] = { count: 0, name: item.productName, image: item.productImage, price: item.price };
            freqMap[item.productId].count++;
          });
        });

        // Build refill candidates: low-supply subs + frequently ordered products
        const candidates = [];

        // 1. Low supply subscriptions (< 7 days)
        for (const sub of activeSubs) {
          const daysLeft = sub.pillsRemaining && sub.dailyDoses
            ? Math.floor(sub.pillsRemaining / sub.dailyDoses) : null;
          if (daysLeft !== null) {
            const products = await base44.entities.Product.filter({ id: sub.productId });
            if (products[0]) {
              candidates.push({
                productId: sub.productId,
                product: products[0],
                reason: daysLeft <= 3 ? 'Critical: < 3 days left' : `Low supply: ~${daysLeft}d remaining`,
                urgency: daysLeft <= 3 ? 'critical' : 'low',
                daysLeft,
              });
            }
          }
        }

        // 2. Frequently reordered (not already in subs)
        const subProductIds = new Set(activeSubs.map(s => s.productId));
        const sortedFreq = Object.entries(freqMap)
          .filter(([id]) => !subProductIds.has(id))
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 3);

        for (const [productId, info] of sortedFreq) {
          const products = await base44.entities.Product.filter({ id: productId });
          if (products[0]) {
            candidates.push({
              productId,
              product: products[0],
              reason: `Ordered ${info.count}× — your go-to`,
              urgency: 'reorder',
              daysLeft: null,
            });
          }
        }

        setItems(candidates.slice(0, 6));
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    load();
  }, [userId]);

  const handleAdd = async (item) => {
    setAdding(prev => ({ ...prev, [item.productId]: true }));
    await addItem(item.product, 1);
    setAdded(prev => ({ ...prev, [item.productId]: true }));
    setAdding(prev => ({ ...prev, [item.productId]: false }));
    setTimeout(() => setAdded(prev => ({ ...prev, [item.productId]: false })), 2000);
  };

  if (!loading && items.length === 0) return null;

  return (
    <div className="px-4 mt-4">
      <div className="flex items-center gap-2 mb-3">
        <RefreshCw className="w-4 h-4 text-forest" />
        <div>
          <h2 className="font-bold text-base text-foreground">Smart Refill</h2>
          <p className="text-[10px] text-muted-foreground">Low stock & frequent buys</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{[1, 2].map(i => <div key={i} className="shimmer h-16 rounded-2xl" />)}</div>
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => {
            const isCritical = item.urgency === 'critical';
            const isAdding = adding[item.productId];
            const isAdded = added[item.productId];

            return (
              <motion.div
                key={item.productId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`flex items-center gap-3 p-3 rounded-2xl border shadow-card ${isCritical ? 'border-orange-200 bg-orange-50' : 'border-border bg-card'}`}
              >
                <div className="w-10 h-10 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                  {item.product.imageURL
                    ? <img src={item.product.imageURL} alt={item.product.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-lg">🌿</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{item.product.name}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {isCritical && <AlertTriangle className="w-2.5 h-2.5 text-orange-500" />}
                    <p className={`text-[10px] font-medium ${isCritical ? 'text-orange-600' : 'text-muted-foreground'}`}>{item.reason}</p>
                  </div>
                  <p className="text-xs font-bold text-forest mt-0.5">${(item.product.salePrice || item.product.price).toFixed(2)}</p>
                </div>
                <button
                  onClick={() => handleAdd(item)}
                  disabled={isAdding}
                  className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition-all flex-shrink-0 ${
                    isAdded ? 'bg-green-500 text-white' : 'bg-forest text-white hover:bg-forest-light'
                  }`}
                >
                  {isAdding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> :
                   isAdded ? <CheckCircle2 className="w-3.5 h-3.5" /> :
                   <ShoppingCart className="w-3.5 h-3.5" />}
                  {isAdded ? 'Added' : 'Add'}
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}