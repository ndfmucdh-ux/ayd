import { base44 } from '@/api/base44Client';
import { User, ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * LoginWall — rendered in place of protected page content for unauthenticated
 * users. Because this replaces (not covers) the protected page, swipe-back
 * can never expose the protected content behind it.
 */
export default function LoginWall() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <div className="w-10 h-10 rounded-2xl bg-forest flex items-center justify-center mb-6">
        <span className="text-white font-bold text-lg">A</span>
      </div>

      <div className="w-14 h-14 rounded-2xl bg-sage-light flex items-center justify-center mb-4">
        <User className="w-7 h-7 text-forest" />
      </div>

      <h1 className="font-bold text-foreground text-xl mb-1">Sign in to continue</h1>
      <p className="text-muted-foreground text-sm mb-6 max-w-xs">
        Sign in to view your profile, orders, subscriptions, and personalized wellness stack.
      </p>

      <button
        onClick={() => base44.auth.redirectToLogin(window.location.href)}
        className="flex items-center gap-2 bg-forest text-white font-bold px-6 py-3 rounded-2xl mb-4 active:scale-95 transition-transform"
      >
        Sign In <ArrowRight className="w-4 h-4" />
      </button>

      <Link to="/shop" className="flex items-center gap-1.5 text-forest text-sm font-semibold">
        <ShoppingBag className="w-4 h-4" /> Browse products
      </Link>
    </div>
  );
}