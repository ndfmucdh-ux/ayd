import { useState, useEffect, useCallback, useRef } from 'react';
import { base44 } from '@/api/base44Client';

const CART_KEY = 'ayd_cart_guest';

function getGuestCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
}
function saveGuestCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function useCart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const userRef = useRef(null);

  // Resolve user once and cache in ref
  const getUser = useCallback(async () => {
    if (userRef.current !== undefined) return userRef.current;
    try {
      const u = await base44.auth.me();
      userRef.current = u;
      return u;
    } catch {
      userRef.current = null;
      return null;
    }
  }, []);

  const loadCart = useCallback(async () => {
    const user = await getUser();
    try {
      if (user) {
        const cartItems = await base44.entities.CartItem.filter({ userId: user.id });
        setItems(cartItems);
      } else {
        setItems(getGuestCart());
      }
    } catch {
      setItems(getGuestCart());
    }
  }, [getUser]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const addItem = useCallback(async (product, quantity = 1, isSubscription = false) => {
    const user = await getUser();
    if (user) {
      const existing = items.find(i => i.productId === product.id && i.isSubscription === isSubscription);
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
          isSubscription
        });
      }
      await loadCart();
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
          isSubscription
        });
      }
      saveGuestCart(guest);
      setItems([...guest]);
    }
  }, [items, loadCart, getUser]);

  const removeItem = useCallback(async (itemId) => {
    const user = await getUser();
    if (user) {
      await base44.entities.CartItem.delete(itemId);
      await loadCart();
    } else {
      const guest = getGuestCart().filter(i => i.id !== itemId);
      saveGuestCart(guest);
      setItems(guest);
    }
  }, [loadCart, getUser]);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity <= 0) { removeItem(itemId); return; }
    const user = await getUser();
    if (user) {
      await base44.entities.CartItem.update(itemId, { quantity });
      await loadCart();
    } else {
      const guest = getGuestCart().map(i => i.id === itemId ? { ...i, quantity } : i);
      saveGuestCart(guest);
      setItems(guest);
    }
  }, [removeItem, loadCart, getUser]);

  const clearCart = useCallback(async () => {
    const user = await getUser();
    if (user) {
      await Promise.all(items.map(item => base44.entities.CartItem.delete(item.id)));
    } else {
      saveGuestCart([]);
    }
    setItems([]);
  }, [items, getUser]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, loading, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart, reload: loadCart };
}