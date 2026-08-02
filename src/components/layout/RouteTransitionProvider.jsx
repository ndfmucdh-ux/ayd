import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { flushSync } from 'react-dom';

/**
 * RouteTransitionProvider
 * Wraps client-side route changes in the View Transitions API when supported,
 * producing an iOS-style push/pop slide. Gracefully no-ops where VT is unsupported
 * or when the user prefers reduced motion.
 *
 * Intercepts internal <a> clicks in the CAPTURE phase (before React Router's own
 * Link handler), preventDefaults, and runs the navigation inside
 * document.startViewTransition with flushSync so React updates synchronously
 * inside the VT callback — guaranteeing a correct before/after snapshot.
 */
export default function RouteTransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const historyRef = useRef([location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = e.target.closest?.('a[href]');
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href) return;
      if (href.startsWith('http://') || href.startsWith('https://') ||
          href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) return;

      // Re-tap guard: navigating to the exact same path+search reloads the page.
      // Prevent it entirely so the active tab never remounts/re-fetches.
      if (href === location.pathname + location.search) {
        e.preventDefault();
        return;
      }

      const supportsVT = typeof document !== 'undefined' && 'startViewTransition' in document;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!supportsVT || reduced) return; // let React Router handle normally

      e.preventDefault();

      // Determine push vs pop by checking if target was visited before current
      const stack = historyRef.current;
      const targetIdx = stack.lastIndexOf(href);
      const isBack = targetIdx !== -1 && targetIdx < stack.length - 1;

      document.documentElement.classList.toggle('vt-back', isBack);
      try {
        document.startViewTransition(() => {
          flushSync(() => navigate(href));
        });
      } finally {
        // update visited stack
        if (isBack) {
          historyRef.current = stack.slice(0, targetIdx + 1);
        } else {
          historyRef.current = [...stack, href];
        }
        // clear the direction flag after the transition kicks off
        setTimeout(() => document.documentElement.classList.remove('vt-back'), 400);
      }
    };

    document.addEventListener('click', onClick, true); // capture phase
    return () => document.removeEventListener('click', onClick, true);
  }, [navigate]);

  return children;
}