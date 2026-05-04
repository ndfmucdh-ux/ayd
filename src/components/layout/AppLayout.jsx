import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, BookOpen, User, ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';
import AYDLogo from './AYDLogo';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/shop', icon: ShoppingBag, label: 'Shop' },
  { path: '/learn', icon: BookOpen, label: 'Learn' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function AppLayout() {
  const location = useLocation();
  const { itemCount } = useCart();

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto relative">
      {/* Green brand header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-forest to-forest-light px-5 pt-5 pb-4 flex items-center justify-between shadow-forest">
        <AYDLogo size="md" showText={true} whiteText />
        <Link to="/cart" className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors duration-200" aria-label="View cart">
          <ShoppingCart className="w-5 h-5 text-white" strokeWidth={1.8} />
          <AnimatePresence>
            {itemCount > 0 && (
              <motion.span
                key={itemCount}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-gold text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5"
              >
                {itemCount > 9 ? '9+' : itemCount}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 bg-white/90 backdrop-blur-xl border-t border-border/40">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-4 py-2 rounded-2xl transition-colors duration-200',
                  active ? 'text-forest' : 'text-muted-foreground'
                )}
              >
                <Icon className={cn('w-5 h-5', active ? 'stroke-[2.2px]' : 'stroke-[1.6px]')} />
                <span className={cn('text-[10px]', active ? 'font-bold' : 'font-medium')}>{label}</span>
                {active && <motion.div layoutId="nav-dot" className="w-1 h-1 rounded-full bg-gold" />}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}