import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { Trash2, Plus, Minus, Tag, ChevronRight, ShoppingBag, RefreshCw, ArrowLeft, Truck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { useT, fmt } from '@/lib/i18n';

export default function Cart() {
  const t = useT();
  const { items, subtotal, removeItem, updateQuantity } = useCart();
  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState('');
  const [promoResult, setPromoResult] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    try {
      const res = await base44.functions.invoke('applyPromoCode', { promoCode, subtotal });
      setPromoResult(res.data);
    } catch (e) {
      setPromoResult({ valid: false, error: t.assistantError });
    }
    setPromoLoading(false);
  };

  const discount = promoResult?.valid ? promoResult.discountAmount : 0;
  const freeShipping = promoResult?.freeShipping || subtotal >= 75;
  const shippingCost = freeShipping ? 0 : 7.99;
  const total = subtotal - discount + shippingCost;

  if (items.length === 0) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 text-center">
      <ShoppingBag className="w-16 h-16 text-muted-foreground/30 mb-4" />
      <h2 className="font-bold text-foreground text-xl mb-2">{t.emptyCart}</h2>
      <p className="text-muted-foreground text-sm mb-6 max-w-xs">{t.emptyCartSub}</p>
      <Link to="/shop" className="bg-forest text-white font-semibold px-6 py-3 rounded-2xl">{t.browseShop}</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4 text-foreground" />
        </button>
        <h1 className="font-bold text-xl text-foreground">{t.cartTitle} ({items.length})</h1>
      </div>

      {/* Items */}
      <div className="px-4 space-y-3 mt-2">
        <AnimatePresence>
          {items.map(item => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              className="bg-card rounded-2xl p-3 border border-border shadow-card flex gap-3"
            >
              <div className="w-16 h-16 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                {item.productImage ? (
                  <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><RefreshCw className="w-5 h-5 text-forest/30" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-foreground leading-tight">{item.productName}</p>
                    {item.isSubscription && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <RefreshCw className="w-2.5 h-2.5 text-forest" />
                        <span className="text-[10px] text-forest font-semibold">{t.subscriptionTag}</span>
                      </div>
                    )}
                  </div>
                  <button onClick={() => removeItem(item.id)} className="p-1 text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2 bg-secondary rounded-lg p-0.5">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-card">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm font-semibold w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-card">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="font-bold text-forest text-base">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Free shipping nudge */}
      {subtotal < 75 && !freeShipping && (
        <div className="mx-4 mt-3 p-3 bg-sage-light rounded-xl border border-border">
          <p className="text-xs text-forest font-medium flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5" />
            <span dangerouslySetInnerHTML={{ __html: fmt(t.freeShippingMsg, { v: `<span class="font-bold">$${(75 - subtotal).toFixed(2)}</span>` }) }} />
          </p>
          <div className="w-full bg-border rounded-full h-1.5 mt-2">
            <div className="bg-forest h-1.5 rounded-full transition-all" style={{ width: `${Math.min(100, (subtotal/75)*100)}%` }} />
          </div>
        </div>
      )}

      {/* Promo Code */}
      <div className="mx-4 mt-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={promoCode}
              onChange={e => setPromoCode(e.target.value.toUpperCase())}
              placeholder={t.promoCode}
              className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 uppercase"
            />
          </div>
          <button onClick={applyPromo} disabled={promoLoading || !promoCode}
            className="px-4 py-2.5 bg-forest text-white text-sm font-semibold rounded-xl disabled:opacity-50"
          >
            {promoLoading ? '…' : t.apply}
          </button>
        </div>
        {promoResult && (
          <p className={`text-xs mt-1.5 font-medium ${promoResult.valid ? 'text-green-600' : 'text-destructive'}`}>
            {promoResult.valid ? `✓ ${promoResult.description} — -$${promoResult.discountAmount?.toFixed(2)}` : promoResult.error}
          </p>
        )}
      </div>

      {/* Order Summary */}
      <div className="mx-4 mt-4 bg-card rounded-2xl p-4 border border-border shadow-card">
        <h3 className="font-bold text-foreground mb-3">{t.orderSummary}</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">{t.subtotal}</span><span className="font-medium">${subtotal.toFixed(2)}</span></div>
          {discount > 0 && <div className="flex justify-between"><span className="text-green-600">{t.promoDiscount}</span><span className="text-green-600 font-medium">-${discount.toFixed(2)}</span></div>}
          <div className="flex justify-between"><span className="text-muted-foreground">{t.shipping}</span><span className={freeShipping ? 'text-green-600 font-medium' : 'font-medium'}>{freeShipping ? t.freeShip : `$${shippingCost.toFixed(2)}`}</span></div>
          <div className="border-t border-border pt-2 flex justify-between">
            <span className="font-bold text-foreground">{t.total}</span>
            <span className="font-bold text-forest text-lg">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Checkout CTA */}
      <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 py-3 bg-background/95 backdrop-blur-sm border-t border-border/50">
        <Link
          to="/checkout"
          state={{ promoCode: promoResult?.valid ? promoCode : null, discount, freeShipping }}
          className="flex items-center justify-between w-full bg-forest text-white font-bold py-4 px-5 rounded-2xl shadow-forest"
        >
          <span>{t.checkout}</span>
          <div className="flex items-center gap-1">
            <span className="font-bold">${total.toFixed(2)}</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </Link>
      </div>
    </div>
  );
}