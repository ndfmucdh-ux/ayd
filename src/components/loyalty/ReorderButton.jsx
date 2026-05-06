import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { RefreshCw, CheckCircle2, Loader2, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';

export default function ReorderButton({ userId }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);
  const { addItem } = useCart();
  const navigate = useNavigate();

  const handleReorder = async () => {
    setLoading(true);
    try {
      // Get active subscriptions
      const subs = await base44.entities.Subscription.filter({ userId, status: 'active' });
      if (subs.length === 0) { alert('No active subscriptions to reorder.'); setLoading(false); return; }

      // Fetch product details for each sub and add to cart
      const results = await Promise.all(
        subs.map(sub => base44.entities.Product.filter({ id: sub.productId }))
      );

      let added = 0;
      for (const products of results) {
        if (products[0]) {
          await addItem(products[0], 1);
          added++;
        }
      }

      setCount(added);
      setDone(true);
      setTimeout(() => navigate('/cart'), 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-forest to-forest-light rounded-2xl p-4 shadow-forest">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
          <RefreshCw className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-white text-sm">Reorder Last Month's Supplements</p>
          <p className="text-white/70 text-xs mt-0.5">Instantly add all your active subscription items to your cart</p>
        </div>
      </div>
      <button
        onClick={handleReorder}
        disabled={loading || done}
        className={`mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${
          done
            ? 'bg-green-400 text-white'
            : 'bg-white text-forest hover:bg-white/90 active:scale-98'
        }`}
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Adding to cart…</>
        ) : done ? (
          <><CheckCircle2 className="w-4 h-4" /> {count} item{count !== 1 ? 's' : ''} added — Going to cart…</>
        ) : (
          <><ShoppingCart className="w-4 h-4" /> Reorder Now (1 Click)</>
        )}
      </button>
    </div>
  );
}