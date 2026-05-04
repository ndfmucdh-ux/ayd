import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { subscriptionId, action, newProductId, pauseDays } = await req.json();

    if (!subscriptionId || !action) {
      return Response.json({ error: 'Missing subscriptionId or action' }, { status: 400 });
    }

    const subscriptions = await base44.asServiceRole.entities.Subscription.filter({ userId: user.id });
    const sub = subscriptions.find(s => s.id === subscriptionId);

    if (!sub) {
      return Response.json({ error: 'Subscription not found' }, { status: 404 });
    }

    if (action === 'pause' || action === 'pauseMonth') {
      const days = action === 'pauseMonth' ? 30 : (pauseDays || 30);
      const pauseUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      await base44.asServiceRole.entities.Subscription.update(subscriptionId, {
        status: 'paused',
        pauseUntil
      });
      return Response.json({ 
        success: true, 
        newStatus: 'paused', 
        pauseUntil,
        message: `Subscription paused for ${days} days. Resumes on ${pauseUntil}.`
      });
    }

    if (action === 'resume') {
      await base44.asServiceRole.entities.Subscription.update(subscriptionId, {
        status: 'active',
        pauseUntil: null
      });
      return Response.json({ success: true, newStatus: 'active', message: 'Subscription resumed.' });
    }

    if (action === 'cancel') {
      await base44.asServiceRole.entities.Subscription.update(subscriptionId, { status: 'cancelled' });
      return Response.json({ success: true, newStatus: 'cancelled', message: 'Subscription cancelled.' });
    }

    if (action === 'swap' && newProductId) {
      const products = await base44.asServiceRole.entities.Product.filter({ id: newProductId });
      if (products.length === 0) {
        return Response.json({ error: 'New product not found' }, { status: 404 });
      }
      const newProduct = products[0];
      const discountedPrice = newProduct.price * (1 - (sub.discountPercent || 15) / 100);

      await base44.asServiceRole.entities.Subscription.update(subscriptionId, {
        productId: newProductId,
        productName: newProduct.name,
        productImage: newProduct.imageURL,
        price: Math.round(discountedPrice * 100) / 100
      });
      return Response.json({ 
        success: true, 
        newStatus: 'active',
        newProduct: newProduct.name,
        message: `Subscription swapped to ${newProduct.name}.`
      });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('pauseOrSwapSubscription error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});