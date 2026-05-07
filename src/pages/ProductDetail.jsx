import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Star, ChevronLeft, RefreshCw, ShoppingCart, Heart, CheckCircle, Minus, Plus, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '@/components/shop/ProductCard';

const FDA_DISCLAIMER = "These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQty] = useState(1);
  const [isSubscription, setIsSubscription] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState('benefits');
  const [expandedSection, setExpandedSection] = useState(null);
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [prods, revs] = await Promise.all([
          base44.entities.Product.filter({ id }),
          base44.entities.Review.filter({ productId: id }, '-created_date', 10)
        ]);
        if (prods.length > 0) {
          const p = prods[0];
          setProduct(p);
          const rel = await base44.entities.Product.filter({ category: p.category }, '-isBestSeller', 6);
          setRelated(rel.filter(r => r.id !== id).slice(0, 4));
        }
        setReviews(revs);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    load();
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    setAdding(true);
    await addItem(product, quantity, isSubscription);
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen bg-background">
      <div className="shimmer h-72 w-full" />
      <div className="p-4 space-y-3">
        <div className="shimmer h-5 w-1/3 rounded" />
        <div className="shimmer h-7 w-3/4 rounded" />
        <div className="shimmer h-20 w-full rounded" />
      </div>
    </div>
  );

  if (!product) return (
    <div className="p-8 text-center">
      <p className="text-muted-foreground">Product not found</p>
      <Link to="/shop" className="text-forest font-semibold mt-2 block">← Back to Shop</Link>
    </div>
  );

  const price = isSubscription ? product.price * 0.85 : (product.salePrice || product.price);
  const allImages = product.images?.length > 0 ? product.images : [product.imageURL].filter(Boolean);

  return (
    <div className="bg-background min-h-screen pb-32">
      {/* Back */}
      <div className="px-4 pt-3 pb-2">
        <button
          onClick={() => window.history.length > 1 ? navigate(-1) : navigate('/shop')}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="w-4 h-4" /><span className="text-sm">Back</span>
        </button>
      </div>

      {/* Image */}
      <div className="mx-4 rounded-3xl bg-sage-light overflow-hidden aspect-square relative">
        {allImages[imgIdx] ? (
          <img src={allImages[imgIdx]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl">🌿</span>
          </div>
        )}
        {allImages.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {allImages.map((_, i) => (
              <button key={i} onClick={() => setImgIdx(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${i === imgIdx ? 'bg-forest w-4' : 'bg-forest/30'}`}
              />
            ))}
          </div>
        )}
        {product.labTested && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-forest text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            <CheckCircle className="w-3 h-3" /> Lab Tested
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-4 mt-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{product.category}</p>
        <h1 className="font-bold text-foreground text-2xl mt-0.5">{product.name}</h1>

        {/* Rating */}
        <div className="flex items-center gap-2 mt-1.5">
          <div className="flex">
            {[1,2,3,4,5].map(i => (
              <Star key={i} className={cn('w-3.5 h-3.5', i <= Math.round(product.rating || 0) ? 'fill-gold text-gold' : 'text-border')} />
            ))}
          </div>
          <span className="text-sm font-semibold text-foreground">{product.rating?.toFixed(1) || '0.0'}</span>
          <span className="text-xs text-muted-foreground">({reviews.length} reviews)</span>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {product.isBestSeller && <span className="text-xs bg-gold/10 text-gold font-semibold px-2.5 py-0.5 rounded-full border border-gold/20">⭐ Best Seller</span>}
          {product.isNew && <span className="text-xs bg-forest/10 text-forest font-semibold px-2.5 py-0.5 rounded-full border border-forest/20">✦ New</span>}
          {product.benefits?.slice(0, 2).map(b => (
            <span key={b} className="text-xs bg-secondary text-secondary-foreground px-2.5 py-0.5 rounded-full">{b}</span>
          ))}
        </div>

        {/* Short description */}
        {product.shortDescription && (
          <p className="text-muted-foreground text-sm mt-3 leading-relaxed">{product.shortDescription}</p>
        )}

        {/* Subscription toggle */}
        {product.isSubscriptionEligible && (
          <div className="mt-4 bg-gradient-to-r from-forest/5 to-forest/10 rounded-2xl p-3 border border-forest/15">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-forest" />
                <span className="font-semibold text-forest text-sm">Subscribe & Save 15%</span>
              </div>
              <button
                onClick={() => setIsSubscription(!isSubscription)}
                className={cn('w-10 h-5.5 rounded-full transition-all duration-200 relative', isSubscription ? 'bg-forest' : 'bg-border')}
                style={{ height: 22 }}
              >
                <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200', isSubscription ? 'left-5' : 'left-0.5')} />
              </button>
            </div>
            {isSubscription && (
              <p className="text-xs text-forest/70">Delivered monthly. Cancel or pause anytime.</p>
            )}
          </div>
        )}

        {/* Qty + Price */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-3 bg-card border border-border rounded-xl p-1">
            <button onClick={() => setQty(q => Math.max(1, q-1))} className="w-8 h-8 flex items-center justify-center hover:bg-secondary rounded-lg">
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-bold text-foreground w-4 text-center">{quantity}</span>
            <button onClick={() => setQty(q => q+1)} className="w-8 h-8 flex items-center justify-center hover:bg-secondary rounded-lg">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-right">
            <p className="font-bold text-forest text-2xl">${(price * quantity).toFixed(2)}</p>
            {isSubscription && <p className="text-xs text-muted-foreground line-through">${(product.price * quantity).toFixed(2)}</p>}
          </div>
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAdd}
          disabled={adding}
          className={cn(
            'w-full mt-3 py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-200',
            added ? 'bg-green-500 text-white' : 'bg-forest text-white hover:bg-forest-light active:scale-98 shadow-forest'
          )}
        >
          {added ? '✓ Added to Cart!' : adding ? 'Adding…' : <><ShoppingCart className="w-4 h-4" /> Add to Cart</>}
        </button>

        {/* Tabs */}
        <div className="flex gap-1 mt-6 bg-secondary rounded-xl p-1">
          {['benefits', 'ingredients', 'reviews'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={cn('flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all', activeTab === tab ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground')}
            >
              {tab}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
            {activeTab === 'benefits' && (
              <div className="space-y-2">
                {product.benefits?.map((b, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 bg-card rounded-xl border border-border">
                    <CheckCircle className="w-4 h-4 text-forest mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-foreground">{b}</span>
                  </div>
                ))}
                {product.suggestedUse && (
                  <div className="p-3 bg-sage-light rounded-xl mt-2">
                    <p className="text-xs font-semibold text-forest mb-1">Suggested Use</p>
                    <p className="text-sm text-foreground">{product.suggestedUse}</p>
                  </div>
                )}
                {product.warnings && (
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100">
                    <p className="text-xs font-semibold text-orange-700 mb-1">⚠ Warnings</p>
                    <p className="text-xs text-orange-700">{product.warnings}</p>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'ingredients' && (
              <div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {product.ingredients?.map((ing, i) => (
                    <span key={i} className="text-xs bg-sage-light text-forest font-medium px-3 py-1 rounded-full border border-forest/10">{ing}</span>
                  ))}
                </div>
                {product.servingSize && (
                  <p className="text-xs text-muted-foreground">Serving Size: {product.servingSize} · {product.servingsPerContainer} servings</p>
                )}
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="space-y-3">
                {reviews.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No reviews yet. Be the first!</p>}
                {reviews.map(r => (
                  <div key={r.id} className="bg-card rounded-xl p-3 border border-border">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm text-foreground">{r.userName || 'Anonymous'}</span>
                      <div className="flex">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} className={cn('w-3 h-3', i <= r.rating ? 'fill-gold text-gold' : 'text-border')} />
                        ))}
                      </div>
                    </div>
                    {r.title && <p className="font-medium text-sm text-foreground">{r.title}</p>}
                    <p className="text-xs text-muted-foreground mt-0.5">{r.body}</p>
                    {r.verified && <p className="text-[10px] text-green-600 mt-1">✓ Verified Purchase</p>}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* FDA Disclaimer */}
        <div className="mt-6 p-3 bg-muted rounded-xl border border-border flex gap-2">
          <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-muted-foreground leading-relaxed">{product.fdaDisclaimer || FDA_DISCLAIMER}</p>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-6">
            <h3 className="font-bold text-foreground text-base mb-3">You May Also Like</h3>
            <div className="grid grid-cols-2 gap-3">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}