import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useCart } from '@/hooks/useCart';
import { ArrowLeft, MapPin, CreditCard, CheckCircle2, Loader2, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

const STATES = ['FL', 'NY', 'CA', 'TX', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI', 'Other'];

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const { promoCode, discount = 0, freeShipping = false } = location.state || {};

  const [step, setStep] = useState(1); // 1: address, 2: payment, 3: confirm
  const [address, setAddress] = useState({ name: '', line1: '', line2: '', city: '', state: 'FL', zip: '', country: 'US' });
  const [payment, setPayment] = useState({ method: 'card', cardLast4: '' });
  const [placing, setPlacing] = useState(false);
  const [orderResult, setOrderResult] = useState(null);

  const shippingCost = freeShipping ? 0 : 7.99;
  const total = subtotal - discount + shippingCost;

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const res = await base44.functions.invoke('createOrder', {
        items: items.map(i => ({
          productId: i.productId,
          productName: i.productName,
          productImage: i.productImage,
          price: i.price,
          quantity: i.quantity,
          isSubscription: i.isSubscription
        })),
        shippingAddress: address,
        promoCode,
        paymentMethod: payment.method
      });
      setOrderResult(res.data);
      await clearCart();
      setStep(3);
    } catch (e) {
      console.error(e);
      alert('Order failed. Please try again.');
    }
    setPlacing(false);
  };

  if (step === 3) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 text-center">
      <motion_div className="animate-scale-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-green-500" />
        </div>
        <h2 className="font-bold text-2xl text-foreground mb-2">Order Placed! 🌿</h2>
        <p className="text-muted-foreground text-sm mb-1">Order #{orderResult?.orderId?.slice(-8).toUpperCase()}</p>
        <p className="text-muted-foreground text-sm mb-2">Total: <span className="font-bold text-forest">${orderResult?.total?.toFixed(2)}</span></p>
        {orderResult?.loyaltyPointsEarned > 0 && (
          <p className="text-gold font-semibold text-sm mb-4">+{orderResult.loyaltyPointsEarned} loyalty points earned! ⭐</p>
        )}
        <p className="text-xs text-muted-foreground mb-6 max-w-xs">
          You'll receive a confirmation email shortly. Track your order in the Orders section of your profile.
        </p>
        <button onClick={() => navigate('/')} className="bg-forest text-white font-bold px-8 py-3.5 rounded-2xl">
          Back to Home
        </button>
      </motion_div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => step > 1 ? setStep(s => s-1) : navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-bold text-xl text-foreground">Checkout</h1>
      </div>

      {/* Progress */}
      <div className="px-4 mb-4">
        <div className="flex items-center gap-0">
          {['Address', 'Payment', 'Confirm'].map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 transition-colors', i+1 <= step ? 'bg-forest text-white' : 'bg-secondary text-muted-foreground')}>
                {i+1 < step ? '✓' : i+1}
              </div>
              {i < 2 && <div className={cn('h-0.5 flex-1 transition-colors', i+1 < step ? 'bg-forest' : 'bg-border')} />}
              <span className={cn('text-[10px] font-medium ml-1 mr-2', i+1 <= step ? 'text-forest' : 'text-muted-foreground')}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4">
        {step === 1 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-forest" />
              <h2 className="font-bold text-foreground">Shipping Address</h2>
            </div>
            {[
              { key: 'name', label: 'Full Name', placeholder: 'John Doe' },
              { key: 'line1', label: 'Address Line 1', placeholder: '123 Main St' },
              { key: 'line2', label: 'Address Line 2 (optional)', placeholder: 'Apt 4B' },
              { key: 'city', label: 'City', placeholder: 'Kissimmee' },
              { key: 'zip', label: 'ZIP Code', placeholder: '34741' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">{label}</label>
                <input
                  value={address[key]}
                  onChange={e => setAddress(a => ({...a, [key]: e.target.value}))}
                  placeholder={placeholder}
                  className="w-full px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>
            ))}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">State</label>
              <select value={address.state} onChange={e => setAddress(a => ({...a, state: e.target.value}))}
                className="w-full px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none"
              >
                {STATES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">Country</label>
              <select value={address.country} onChange={e => setAddress(a => ({...a, country: e.target.value}))}
                className="w-full px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none"
              >
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="MX">Mexico</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-4 h-4 text-forest" />
              <h2 className="font-bold text-foreground">Payment Method</h2>
            </div>
            {[
              { value: 'apple_pay', label: '🍎 Apple Pay', sub: 'Fast, secure checkout' },
              { value: 'card', label: '💳 Credit / Debit Card', sub: 'Visa, Mastercard, Amex' },
            ].map(opt => (
              <button key={opt.value} onClick={() => setPayment(p => ({...p, method: opt.value}))}
                className={cn('w-full p-4 rounded-2xl border-2 text-left transition-all', payment.method === opt.value ? 'border-forest bg-forest/5' : 'border-border bg-card hover:border-forest/40')}
              >
                <p className="font-semibold text-foreground text-sm">{opt.label}</p>
                <p className="text-xs text-muted-foreground">{opt.sub}</p>
              </button>
            ))}
            {payment.method === 'card' && (
              <div className="space-y-2 p-4 bg-sage-light rounded-2xl">
                <input placeholder="Card Number" className="w-full px-3 py-2.5 bg-card border border-border rounded-xl text-sm" />
                <div className="flex gap-2">
                  <input placeholder="MM/YY" className="flex-1 px-3 py-2.5 bg-card border border-border rounded-xl text-sm" />
                  <input placeholder="CVV" className="flex-1 px-3 py-2.5 bg-card border border-border rounded-xl text-sm" />
                </div>
              </div>
            )}
          </div>
        )}

        {step < 3 && (
          <div className="mt-6 bg-card rounded-2xl p-4 border border-border">
            <h3 className="font-semibold text-sm text-foreground mb-2 flex items-center gap-2"><Package className="w-4 h-4 text-forest" /> Order Summary</h3>
            {items.slice(0,3).map(i => (
              <div key={i.id} className="flex justify-between py-1">
                <span className="text-xs text-muted-foreground truncate flex-1">{i.productName} ×{i.quantity}</span>
                <span className="text-xs font-medium text-foreground ml-2">${(i.price * i.quantity).toFixed(2)}</span>
              </div>
            ))}
            {items.length > 3 && <p className="text-xs text-muted-foreground">+{items.length - 3} more items</p>}
            <div className="border-t border-border mt-2 pt-2 flex justify-between">
              <span className="text-sm font-bold text-foreground">Total</span>
              <span className="text-sm font-bold text-forest">${total.toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 py-3 bg-background/95 backdrop-blur-sm border-t border-border/50">
        {step === 1 && (
          <button
            onClick={() => setStep(2)}
            disabled={!address.name || !address.line1 || !address.city || !address.zip}
            className="w-full bg-forest text-white font-bold py-4 rounded-2xl disabled:opacity-50"
          >
            Continue to Payment
          </button>
        )}
        {step === 2 && (
          <button onClick={placeOrder} disabled={placing}
            className="w-full bg-forest text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {placing ? <><Loader2 className="w-4 h-4 animate-spin" /> Placing Order…</> : `Place Order · $${total.toFixed(2)}`}
          </button>
        )}
      </div>
    </div>
  );
}

const motion_div = ({ children, className }) => <div className={className}>{children}</div>;