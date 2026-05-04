import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { items, shippingAddress, promoCode, paymentMethod } = await req.json();

    if (!items || items.length === 0) {
      return Response.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // Calculate subtotal
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Apply promo code
    let discount = 0;
    let promoApplied = null;
    if (promoCode) {
      const promoCodes = {
        'WELCOME15': 0.15,
        'AYD10': 0.10,
        'HARMONY20': 0.20,
        'NEWUSER': 0.10
      };
      const discountRate = promoCodes[promoCode.toUpperCase()];
      if (discountRate) {
        discount = subtotal * discountRate;
        promoApplied = promoCode.toUpperCase();
      }
    }

    // Calculate shipping
    const isInternational = shippingAddress?.country && shippingAddress.country !== 'US';
    const shippingCost = subtotal >= 75 ? 0 : (isInternational ? 24.99 : 7.99);

    const total = subtotal - discount + shippingCost;

    // Loyalty points: 1 point per $1 spent
    const loyaltyPointsEarned = Math.floor(total);

    // Create order
    const order = await base44.asServiceRole.entities.Order.create({
      userId: user.id,
      items,
      status: 'confirmed',
      subtotal: Math.round(subtotal * 100) / 100,
      shippingCost: Math.round(shippingCost * 100) / 100,
      discount: Math.round(discount * 100) / 100,
      total: Math.round(total * 100) / 100,
      promoCode: promoApplied,
      shippingAddress,
      paymentMethod: paymentMethod || 'card',
      loyaltyPointsEarned
    });

    // Clear cart
    const cartItems = await base44.asServiceRole.entities.CartItem.filter({ userId: user.id });
    for (const item of cartItems) {
      await base44.asServiceRole.entities.CartItem.delete(item.id);
    }

    // Update loyalty points
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ userId: user.id });
    if (profiles.length > 0) {
      const currentPoints = profiles[0].loyaltyPoints || 0;
      const newPoints = currentPoints + loyaltyPointsEarned;
      const tier = newPoints >= 5000 ? 'Platinum' : newPoints >= 2000 ? 'Gold' : newPoints >= 500 ? 'Silver' : 'Bronze';
      await base44.asServiceRole.entities.UserProfile.update(profiles[0].id, {
        loyaltyPoints: newPoints,
        loyaltyTier: tier
      });
    }

    // Log loyalty transaction
    await base44.asServiceRole.entities.LoyaltyTransaction.create({
      userId: user.id,
      points: loyaltyPointsEarned,
      type: 'earned',
      reason: `Order #${order.id.slice(-6).toUpperCase()}`,
      orderId: order.id
    });

    console.log(`Order created: ${order.id} for user ${user.id}, total: $${total}`);

    return Response.json({ 
      success: true, 
      orderId: order.id,
      total,
      loyaltyPointsEarned,
      order
    });
  } catch (error) {
    console.error('createOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});