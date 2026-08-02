import { useEffect } from 'react';

/**
 * useNativeGestures
 * Blocks pinch-zoom, multi-touch zoom, and double-tap zoom at the document level
 * so the app feels like a native iOS binary rather than a pinch-zoomable webpage.
 * Cleans up all listeners on unmount.
 */
export function useNativeGestures() {
  useEffect(() => {
    const blockGesture = (e) => e.preventDefault();

    const blockMultiTouch = (e) => {
      if (e.touches.length > 1) e.preventDefault();
    };

    let lastTouchEnd = 0;
    const blockDoubleTap = (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) e.preventDefault();
      lastTouchEnd = now;
    };

    document.addEventListener('gesturestart', blockGesture, { passive: false });
    document.addEventListener('gesturechange', blockGesture, { passive: false });
    document.addEventListener('gestureend', blockGesture, { passive: false });
    document.addEventListener('touchmove', blockMultiTouch, { passive: false });
    document.addEventListener('touchend', blockDoubleTap, { passive: false });

    return () => {
      document.removeEventListener('gesturestart', blockGesture);
      document.removeEventListener('gesturechange', blockGesture);
      document.removeEventListener('gestureend', blockGesture);
      document.removeEventListener('touchmove', blockMultiTouch);
      document.removeEventListener('touchend', blockDoubleTap);
    };
  }, []);
}