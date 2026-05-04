import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, BookOpen, User, ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';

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
      {/* Top bar */}
      <header className="sticky top-0 z-50 glass border-b border-border/50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-forest flex items-center justify-center">
            <span className="text-white text-xs font-bold">A</span>
          </div>
          <span className="font-bold text-forest text-lg tracking-tight">AYD</span>
          <span className="text-muted-foreground text-xs font-medium">Health</span>
        </div>
        <Link to="/cart" className="relative p-2 rounded-xl hover:bg-secondary transition-colors">
          <ShoppingCart className="w-5 h-5 text-forest" />
          {itemCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {itemCount > 9 ? '9+' : itemCount}
            </span>
          )}
        </Link>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 glass border-t border-border/50">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-200',
                  active ? 'text-forest' : 'text-muted-foreground hover:text-forest/70'
                )}
              >
                <Icon className={cn('w-5 h-5 transition-all', active && 'scale-110')} />
                <span className={cn('text-[10px] font-medium', active && 'font-semibold')}>{label}</span>
                {active && <div className="w-1 h-1 rounded-full bg-gold" />}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}