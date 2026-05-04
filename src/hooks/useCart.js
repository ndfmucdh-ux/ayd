import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

// Simple in-memory cart with localStorage persistence for guests
const CART_KEY = 'ayd_cart_guest';

function getGuestCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveGuestCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function useCart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    try {
      const user = await base44.auth.me();
      if (user) {
        const cartItems = await base44.entities.CartItem.filter({ userId: user.id });
        setItems(cartItems);
      } else {
        setItems(getGuestCart());
      }
    } catch {
      setItems(getGuestCart());
    }
  }, []);

  useEffect(() => { loadCart(); }, [loadCart]);

  const addItem = useCallback(async (product, quantity = 1, isSubscription = false) => {
    try {
      const user = await base44.auth.me();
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
            price: isSubscription ? product.price * 0.85 : product.price,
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
            price: isSubscription ? product.price * 0.85 : product.price,
            quantity,
            isSubscription
          });
        }
        saveGuestCart(guest);
        setItems([...guest]);
      }
    } catch (error) {
      console.error('addItem error:', error);
    }
  }, [items, loadCart]);

  const removeItem = useCallback(async (itemId) => {
    try {
      const user = await base44.auth.me();
      if (user) {
        await base44.entities.CartItem.delete(itemId);
        await loadCart();
      } else {
        const guest = getGuestCart().filter(i => i.id !== itemId);
        saveGuestCart(guest);
        setItems(guest);
      }
    } catch (error) {
      console.error('removeItem error:', error);
    }
  }, [loadCart]);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity <= 0) { removeItem(itemId); return; }
    try {
      const user = await base44.auth.me();
      if (user) {
        await base44.entities.CartItem.update(itemId, { quantity });
        await loadCart();
      } else {
        const guest = getGuestCart().map(i => i.id === itemId ? { ...i, quantity } : i);
        saveGuestCart(guest);
        setItems(guest);
      }
    } catch (error) {
      console.error('updateQuantity error:', error);
    }
  }, [removeItem, loadCart]);

  const clearCart = useCallback(async () => {
    try {
      const user = await base44.auth.me();
      if (user) {
        for (const item of items) {
          await base44.entities.CartItem.delete(item.id);
        }
      } else {
        saveGuestCart([]);
      }
      setItems([]);
    } catch (error) {
      console.error('clearCart error:', error);
    }
  }, [items]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, loading, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart, reload: loadCart };
}