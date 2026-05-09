import { useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';

const LOW_SUPPLY_DAYS = 3;
const STORAGE_KEY = 'ayd_auto_added_subs';

/**
 * Watches active subscriptions for < 3 days of supply remaining.
 * If autoAddLowSupply is enabled in the user's profile preferences,
 * automatically adds the product to the cart (once per subscription per week).
 */
export function useLowSupplyAutoAdd(subscriptions, automationPrefs, addItem) {
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    if (automationPrefs?.autoAddLowSupply === false) return;
    if (!subscriptions?.length || !addItem) return;

    const activeSubs = subscriptions.filter(s => s.status === 'active');
    if (activeSubs.length === 0) return;

    const lowSupplySubs = activeSubs.filter(sub => {
      if (!sub.pillsRemaining || !sub.dailyDoses) return false;
      const daysLeft = sub.pillsRemaining / sub.dailyDoses;
      return daysLeft < LOW_SUPPLY_DAYS;
    });

    if (lowSupplySubs.length === 0) return;
    hasRun.current = true;

    // Debounce: track which subs were auto-added this week
    const stored = (() => {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
    })();
    const now = Date.now();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;

    const toAdd = lowSupplySubs.filter(sub => {
      const lastAdded = stored[sub.id];
      return !lastAdded || (now - lastAdded) > oneWeek;
    });

    if (toAdd.length === 0) return;

    const run = async () => {
      for (const sub of toAdd) {
        try {
          const products = await base44.entities.Product.filter({ id: sub.productId });
          if (products[0]) {
            await addItem(products[0], 1);
            stored[sub.id] = now;
            console.log(`[AutoAdd] Low supply detected for ${sub.productName} — added to cart.`);
          }
        } catch (e) {
          console.error('[AutoAdd] Failed to add product:', e);
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    };

    run();
  }, [subscriptions, automationPrefs, addItem]);
}