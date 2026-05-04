import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { promoCode, subtotal } = await req.json();

    if (!promoCode || !subtotal) {
      return Response.json({ error: 'Missing promoCode or subtotal' }, { status: 400 });
    }

    const promoCodes = {
      'WELCOME15': { discount: 0.15, description: '15% off your order', minOrder: 0 },
      'AYD10': { discount: 0.10, description: '10% off your order', minOrder: 25 },
      'HARMONY20': { discount: 0.20, description: '20% off — Harmony Stack special', minOrder: 50 },
      'NEWUSER': { discount: 0.10, description: '10% off for new customers', minOrder: 0 },
      'FREESHIP': { discount: 0, freeShipping: true, description: 'Free shipping!', minOrder: 0 }
    };

    const code = promoCode.toUpperCase().trim();
    const promo = promoCodes[code];

    if (!promo) {
      return Response.json({ valid: false, error: 'Invalid promo code' });
    }

    if (subtotal < promo.minOrder) {
      return Response.json({ 
        valid: false, 
        error: `Minimum order of $${promo.minOrder} required for this code` 
      });
    }

    const discountAmount = promo.freeShipping ? 0 : Math.round(subtotal * promo.discount * 100) / 100;

    return Response.json({
      valid: true,
      code,
      discountAmount,
      freeShipping: promo.freeShipping || false,
      description: promo.description
    });
  } catch (error) {
    console.error('applyPromoCode error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});