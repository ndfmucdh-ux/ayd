import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

const CART_KEY = 'ayd_cart_guest';

function getGuestCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
}
function saveGuestCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

// Shared user promise so all hook instances resolve the same user
let _userPromise = null;
function getCachedUser() {
  if (!_userPromise) {
    _userPromise = base44.auth.me().catch(() => null);
  }
  return _userPromise;
}

export function useCart() {
  const [items, setItems] = useState([]);

  const loadCart = useCallback(async () => {
    const user = await getCachedUser();
    if (user) {
      const cartItems = await base44.entities.CartItem.filter({ userId: user.id });
      setItems(cartItems);
    } else {
      setItems(getGuestCart());
    }
  }, []);

  useEffect(() => {
    loadCart();
    // Real-time subscription so cart badge updates instantly across all pages
    let unsubscribe = null;
    getCachedUser().then(user => {
      if (user) {
        unsubscribe = base44.entities.CartItem.subscribe((event) => {
          if (event.type === 'create') {
            setItems(prev => {
              const exists = prev.find(i => i.id === event.id);
              return exists ? prev : [...prev, event.data];
            });
          } else if (event.type === 'update') {
            setItems(prev => prev.map(i => i.id === event.id ? event.data : i));
          } else if (event.type === 'delete') {
            setItems(prev => prev.filter(i => i.id !== event.id));
          }
        });
      }
    });
    return () => { if (unsubscribe) unsubscribe(); };
  }, [loadCart]);

  const addItem = useCallback(async (product, quantity = 1, isSubscription = false) => {
    const user = await getCachedUser();
    if (user) {
      // Fetch fresh items to avoid stale closure
      const currentItems = await base44.entities.CartItem.filter({ userId: user.id });
      const existing = currentItems.find(i => i.productId === product.id && i.isSubscription === isSubscription);
      if (existing) {
        await base44.entities.CartItem.update(existing.id, { quantity: existing.quantity + quantity });
      } else {
        await base44.entities.CartItem.create({
          userId: user.id,
          productId: product.id,
          productName: product.name,
          productImage: product.imageURL,
          price: isSubscription ? product.price * 0.85 : (product.salePrice || product.price),
          quantity,
          isSubscription,
        });
      }
      const updated = await base44.entities.CartItem.filter({ userId: user.id });
      setItems(updated);
    } else {
      const guest = getGuestCart();
      const existing = guest.find(i => i.productId === product.id && i.isSubscription === isSubscription);
      if (existing) {
        existing.quantity += quantity;
      } else {
        guest.push({
          id: `guest_${Date.now()}`,
          productId: product.id,
          productName: product.name,
          productImage: product.imageURL,
          price: isSubscription ? product.price * 0.85 : (product.salePrice || product.price),
          quantity,
          isSubscription,
        });
      }
      saveGuestCart(guest);
      setItems([...guest]);
    }
  }, []);

  const removeItem = useCallback(async (itemId) => {
    const user = await getCachedUser();
    if (user) {
      await base44.entities.CartItem.delete(itemId);
      const updated = await base44.entities.CartItem.filter({ userId: user.id });
      setItems(updated);
    } else {
      const guest = getGuestCart().filter(i => i.id !== itemId);
      saveGuestCart(guest);
      setItems(guest);
    }
  }, []);

  const updateQuantity = useCallback(async (itemId, qty) => {
    if (qty <= 0) { removeItem(itemId); return; }
    const user = await getCachedUser();
    if (user) {
      await base44.entities.CartItem.update(itemId, { quantity: qty });
      const updated = await base44.entities.CartItem.filter({ userId: user.id });
      setItems(updated);
    } else {
      const guest = getGuestCart().map(i => i.id === itemId ? { ...i, quantity: qty } : i);
      saveGuestCart(guest);
      setItems(guest);
    }
  }, [removeItem]);

  const clearCart = useCallback(async () => {
    const user = await getCachedUser();
    if (user) {
      const current = await base44.entities.CartItem.filter({ userId: user.id });
      await Promise.all(current.map(item => base44.entities.CartItem.delete(item.id)));
    } else {
      saveGuestCart([]);
    }
    setItems([]);
  }, []);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart, reload: loadCart };
}