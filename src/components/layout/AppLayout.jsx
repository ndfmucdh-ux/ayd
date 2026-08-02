import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, BookOpen, User, ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';
import AYDLogo from './AYDLogo';
import LanguageSelector from './LanguageSelector';
import { motion, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { getTranslation, useLanguage } from '@/lib/i18n';
import { useScrollRestore } from '@/lib/ScrollContext';
import { useNavigationType } from 'react-router-dom';

function NavItems(t) {
  return [
    { path: '/', icon: Home, label: t.home },
    { path: '/shop', icon: ShoppingBag, label: t.shop },
    { path: '/learn', icon: BookOpen, label: t.learn },
    { path: '/profile', icon: User, label: t.profile },
  ];
}

export default function AppLayout() {
  const location = useLocation();
  const navType = useNavigationType();
  const { itemCount } = useCart();
  const mainRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const lang = useLanguage();
  const t = getTranslation(lang);
  const { saveScroll, getScroll } = useScrollRestore();
  const prevPathnameRef = useRef(null);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 40);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // Save scroll position before leaving a page
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    return () => {
      if (prevPathnameRef.current) {
        saveScroll(prevPathnameRef.current, el.scrollTop);
      }
    };
  }, [location.pathname, saveScroll]);

  // Restore or reset scroll on page change
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;

    prevPathnameRef.current = location.pathname;

    if (navType === 'POP') {
      // Back/forward — restore saved scroll
      const saved = getScroll(location.pathname);
      requestAnimationFrame(() => { el.scrollTop = saved; });
      setScrolled(saved > 40);
    } else {
      // Forward navigation — scroll to top
      el.scrollTop = 0;
      setScrolled(false);
    }
  }, [location.pathname, navType, getScroll]);

  return (
    <div className="h-screen overflow-hidden bg-background flex flex-col max-w-lg mx-auto relative">
      {/* Dynamic green hero header */}
      <motion.header
        animate={{
          paddingTop: scrolled ? 'calc(env(safe-area-inset-top) + 10px)' : 'calc(env(safe-area-inset-top) + 20px)',
          paddingBottom: scrolled ? 10 : 20,
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="sticky top-0 z-50 bg-gradient-to-br from-forest to-forest-light px-5 flex items-center justify-between shadow-forest overflow-hidden"
      >
        {/* Background blob decoration */}
        <div className="absolute right-[-24px] top-[-24px] w-32 h-32 rounded-full bg-white/10 pointer-events-none" />

        {/* Logo + brand */}
        <motion.div
          className="flex items-center gap-3 relative z-10"
          animate={{ scale: scrolled ? 0.85 : 1 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          style={{ transformOrigin: 'left center' }}
        >
          <AYDLogo size="md" showText={false} whiteText />
          <AnimatePresence>
            {!scrolled && (
              <motion.div
                key="brand-text"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col leading-none"
              >
                <span className="font-extrabold text-white text-lg tracking-tight">AYD Health</span>
                <span className="text-white/60 text-[10px] font-semibold uppercase tracking-widest">Natural Supplements</span>
              </motion.div>
            )}
            {scrolled && (
              <motion.span
                key="brand-compact"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="font-extrabold text-white text-base tracking-tight"
              >
                AYD Health
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Language + Cart */}
        <div className="flex items-center gap-2 z-10">
        <LanguageSelector />
        <Link
          to="/cart"
          className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors duration-200"
          aria-label="View cart"
        >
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
        </div>
        </motion.header>

      {/* Page content */}
      <main ref={mainRef} className="flex-1 overflow-y-auto pb-20 ayd-scroll">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 bg-white/90 backdrop-blur-xl border-t border-border/40 pb-safe">
        <div className="flex items-center justify-around px-2 pt-2 pb-2">
          {NavItems(t).map(({ path, icon: Icon, label }) => {
            const active = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
            return (
              <Link
                key={path}
                to={path}
                onClick={() => {
                  // Re-tap on the active tab: never re-navigate, just scroll to top.
                  if (active && mainRef.current) {
                    mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 px-4 py-2 rounded-2xl transition-colors duration-200 min-h-touch',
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