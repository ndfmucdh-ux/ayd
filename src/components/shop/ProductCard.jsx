import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Plus, Heart, RefreshCw, Leaf, Check } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useT, useLanguage, localizedField, categoryLabel } from '@/lib/i18n';

export default function ProductCard({ product, wishlist = [], onWishlistToggle }) {
  const { addItem } = useCart();
  const t = useT();
  const lang = useLanguage();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const isWishlisted = wishlist.includes(product.id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (adding || added) return;
    setAdding(true);
    try {
      await addItem(product, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  const discountedPrice = product.salePrice || product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const name = localizedField(product, 'name', lang);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300">
          {/* Image */}
          <div className="relative bg-sage-light aspect-square overflow-hidden rounded-xl">
            {product.imageURL ? (
              <img
                src={product.imageURL}
                alt={name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-forest/10 flex items-center justify-center">
                  <Leaf className="w-7 h-7 text-forest/40" />
                </div>
              </div>
            )}
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.isBestSeller && (
                <span className="text-[10px] font-bold bg-gold text-white px-2 py-0.5 rounded-full">{t.bestSeller}</span>
              )}
              {product.isNew && (
                <span className="text-[10px] font-bold bg-forest text-white px-2 py-0.5 rounded-full">{t.newBadge}</span>
              )}
              {product.labTested && (
                <span className="text-[10px] font-semibold bg-white/90 text-forest px-2 py-0.5 rounded-full flex items-center gap-0.5">
                  <Check className="w-2.5 h-2.5" strokeWidth={3} /> {t.labTested}
                </span>
              )}
            </div>
            {/* Wishlist */}
            {onWishlistToggle && (
              <button
                onClick={(e) => { e.preventDefault(); onWishlistToggle(product.id); }}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors"
              >
                <Heart className={cn('w-3.5 h-3.5', isWishlisted ? 'fill-red-500 text-red-500' : 'text-muted-foreground')} />
              </button>
            )}
            {/* Subscribe badge */}
            {product.isSubscriptionEligible && (
              <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-forest/90 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full">
                <RefreshCw className="w-2.5 h-2.5" />
                {t.subscribeSave}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-3">
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-0.5">{categoryLabel(lang, product.category)}</p>
            <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-2 mb-1.5">{name}</h3>

            {product.rating > 0 && (
              <div className="flex items-center gap-1 mb-2">
                <div className="flex">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className={cn('w-2.5 h-2.5', i <= Math.round(product.rating) ? 'fill-gold text-gold' : 'text-border')} />
                  ))}
                </div>
                <span className="text-[10px] text-muted-foreground">({product.reviewCount || 0})</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-forest text-base">${discountedPrice.toFixed(2)}</span>
                {hasDiscount && (
                  <span className="text-[11px] text-muted-foreground line-through ml-1">${product.price.toFixed(2)}</span>
                )}
              </div>
              <button
                onClick={handleAddToCart}
                disabled={adding}
                aria-label={t.addToCart}
                className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 font-bold text-sm',
                  added ? 'bg-green-500 text-white scale-110' : 'bg-forest text-white hover:bg-forest-light active:scale-95'
                )}
              >
                {added ? <Check className="w-4 h-4" strokeWidth={3} /> : adding ? '…' : <Plus className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}