import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';
import { renderPurchaseEmail, formatOrderNumber, SITE_BASE } from '../../shared/emailTemplate.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  console.log(`Stripe webhook received: ${event.type}`);

  const base44 = createClientFromRequest(req);

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      await handleCheckoutCompleted(base44, session);
    } else if (event.type === 'checkout.session.expired') {
      const session = event.data.object;
      await handleCheckoutExpired(base44, session);
    } else if (event.type === 'invoice.paid') {
      const invoice = event.data.object;
      await handleInvoicePaid(base44, invoice);
    } else if (event.type === 'invoice.payment_failed') {
      const invoice = event.data.object;
      await handleInvoicePaymentFailed(base44, invoice);
    }
  } catch (err) {
    console.error(`Error handling ${event.type}:`, err.message);
    // Return 200 anyway so Stripe doesn't retry — log the error
  }

  return Response.json({ received: true });
});

async function handleCheckoutCompleted(base44, session) {
  console.log(`checkout.session.completed: ${session.id}, mode: ${session.mode}`);

  const customerId = session.customer;
  const customerEmail = session.customer_details?.email;
  const shippingDetails = session.shipping_details;
  const amountTotal = (session.amount_total || 0) / 100;

  // Build shipping address from Stripe's collected data
  const shippingAddress = shippingDetails?.address ? {
    name: shippingDetails.name,
    line1: shippingDetails.address.line1,
    line2: shippingDetails.address.line2,
    city: shippingDetails.address.city,
    state: shippingDetails.address.state,
    zip: shippingDetails.address.postal_code,
    country: shippingDetails.address.country,
  } : null;

  // Try to find the user by email
  let userId = null;
  if (customerEmail) {
    const users = await base44.asServiceRole.entities.User.filter({ email: customerEmail });
    if (users.length > 0) userId = users[0].id;
  }

  // Retrieve line items from Stripe
  const lineItemsResponse = await stripe.checkout.sessions.listLineItems(session.id, { limit: 50 });
  const items = lineItemsResponse.data
    .filter(li => li.description !== 'Shipping') // exclude the shipping line item we added
    .map(li => ({
      productName: li.description,
      price: (li.amount_total / 100) / li.quantity,
      quantity: li.quantity,
      isSubscription: session.mode === 'subscription',
    }));

  const loyaltyPointsEarned = Math.floor(amountTotal);

  // Create the order record
  const order = await base44.asServiceRole.entities.Order.create({
    userId: userId || 'guest',
    items,
    status: 'confirmed',
    subtotal: amountTotal,
    shippingCost: 0, // already included in total from Stripe
    discount: 0,
    total: amountTotal,
    shippingAddress,
    paymentMethod: 'stripe',
    loyaltyPointsEarned,
    trackingNumber: null,
  });

  console.log(`Order created from webhook: ${order.id} for ${customerEmail}, total: $${amountTotal}`);

  // Award loyalty points if we found the user
  if (userId) {
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ userId });
    if (profiles.length > 0) {
      const currentPoints = profiles[0].loyaltyPoints || 0;
      const newPoints = currentPoints + loyaltyPointsEarned;
      const tier = newPoints >= 5000 ? 'Platinum' : newPoints >= 2000 ? 'Gold' : newPoints >= 500 ? 'Silver' : 'Bronze';
      await base44.asServiceRole.entities.UserProfile.update(profiles[0].id, {
        loyaltyPoints: newPoints,
        loyaltyTier: tier,
      });

      await base44.asServiceRole.entities.LoyaltyTransaction.create({
        userId,
        points: loyaltyPointsEarned,
        type: 'earned',
        reason: `Order #${order.id.slice(-6).toUpperCase()} via Stripe`,
        orderId: order.id,
      });

      // Clear cart for the user
      const cartItems = await base44.asServiceRole.entities.CartItem.filter({ userId });
      for (const item of cartItems) {
        await base44.asServiceRole.entities.CartItem.delete(item.id);
      }
      console.log(`Cart cleared and ${loyaltyPointsEarned} loyalty pts awarded to user ${userId}`);
    }
  }

  // ── Rich purchase thank-you email (registered users only) ──
  if (userId && customerEmail) {
    try {
      const users = await base44.asServiceRole.entities.User.filter({ id: userId });
      const u = users[0];
      const firstName = (u?.full_name || '').split(' ')[0] || 'amigo';

      // Enrich Stripe line items with product image/category by matching name
      const allProducts = await base44.asServiceRole.entities.Product.list('-isBestSeller', 100);
      const byName = {};
      for (const p of allProducts) byName[p.name.toLowerCase()] = p;
      const enriched = items.map(it => {
        const p = byName[(it.productName || '').toLowerCase()];
        return {
          name: it.productName,
          qty: it.quantity,
          price: it.price,
          image: p?.imageURL || '',
          category: p?.category,
          productId: p?.id,
        };
      });

      // Cross-sell: 2 best-sellers from categories NOT purchased
      const purchasedCats = new Set(enriched.map(i => i.category).filter(Boolean));
      const otherCatBest = allProducts.filter(p => p.isBestSeller && !purchasedCats.has(p.category));
      const otherCatAny = allProducts.filter(p => !purchasedCats.has(p.category));
      const pool = otherCatBest.length >= 2 ? otherCatBest : otherCatAny;
      const suggestions = pool.slice(0, 2).map(p => ({
        name: p.name,
        category: p.category || 'Wellness',
        price: p.salePrice || p.price,
        image: p.imageURL || '',
        url: `${SITE_BASE}/product/${p.id}`,
      }));

      const { html, text } = renderPurchaseEmail({
        firstName,
        orderNumber: formatOrderNumber(order.id),
        items: enriched,
        subtotal: order.subtotal,
        shipping: order.shippingCost,
        total: order.total,
        orderUrl: `${SITE_BASE}/orders`,
        suggestions,
        subscribeUrl: `${SITE_BASE}/shop`,
        shopUrl: `${SITE_BASE}/shop`,
        learnUrl: `${SITE_BASE}/learn`,
        accountUrl: `${SITE_BASE}/profile`,
      });

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: customerEmail,
        from_name: 'AYD Health',
        subject: 'Gracias por tu compra — AYD Health 🌿',
        body: html,
      });
      console.log(`Purchase thank-you email sent to ${customerEmail}`);
    } catch (emailErr) {
      console.error('Purchase thank-you email failed:', emailErr.message);
    }
  }
}

async function handleCheckoutExpired(base44, session) {
  console.log(`checkout.session.expired: ${session.id}`);
  // Nothing needed — the user's cart remains untouched
}

async function handleInvoicePaid(base44, invoice) {
  // Fires for recurring subscription renewals after the first payment
  if (!invoice.subscription) return;
  console.log(`invoice.paid for subscription: ${invoice.subscription}, customer: ${invoice.customer_email}`);

  const customerEmail = invoice.customer_email;
  if (!customerEmail) return;

  const users = await base44.asServiceRole.entities.User.filter({ email: customerEmail });
  if (users.length === 0) return;
  const userId = users[0].id;

  // Update subscription nextBillingDate
  const subs = await base44.asServiceRole.entities.Subscription.filter({ userId, status: 'active' });
  for (const sub of subs) {
    const nextDate = invoice.lines?.data?.[0]?.period?.end;
    if (nextDate) {
      await base44.asServiceRole.entities.Subscription.update(sub.id, {
        nextBillingDate: new Date(nextDate * 1000).toISOString().split('T')[0],
        lowSupplyAlertSent: false, // reset alert for new cycle
      });
    }
  }

  // Award loyalty points for renewal
  const amountPaid = (invoice.amount_paid || 0) / 100;
  const loyaltyPointsEarned = Math.floor(amountPaid);
  if (loyaltyPointsEarned > 0) {
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ userId });
    if (profiles.length > 0) {
      const currentPoints = profiles[0].loyaltyPoints || 0;
      const newPoints = currentPoints + loyaltyPointsEarned;
      const tier = newPoints >= 5000 ? 'Platinum' : newPoints >= 2000 ? 'Gold' : newPoints >= 500 ? 'Silver' : 'Bronze';
      await base44.asServiceRole.entities.UserProfile.update(profiles[0].id, {
        loyaltyPoints: newPoints,
        loyaltyTier: tier,
      });
      await base44.asServiceRole.entities.LoyaltyTransaction.create({
        userId,
        points: loyaltyPointsEarned,
        type: 'earned',
        reason: 'Subscription renewal',
      });
    }
  }

  console.log(`Subscription renewal processed for user ${userId}`);
}

async function handleInvoicePaymentFailed(base44, invoice) {
  if (!invoice.subscription) return;
  console.log(`invoice.payment_failed for subscription: ${invoice.subscription}, customer: ${invoice.customer_email}`);

  const customerEmail = invoice.customer_email;
  if (!customerEmail) return;

  const users = await base44.asServiceRole.entities.User.filter({ email: customerEmail });
  if (users.length === 0) return;
  const userId = users[0].id;

  // Mark subscriptions as paused due to payment failure
  const subs = await base44.asServiceRole.entities.Subscription.filter({ userId, status: 'active' });
  for (const sub of subs) {
    await base44.asServiceRole.entities.Subscription.update(sub.id, { status: 'paused' });
  }

  // Notify user by email
  await base44.asServiceRole.integrations.Core.SendEmail({
    to: customerEmail,
    subject: '⚠️ Payment failed for your AYD Health subscription',
    body: `Hi there,\n\nWe were unable to process your subscription payment. Your subscription has been paused.\n\nPlease update your payment method to continue receiving your supplements.\n\n— The AYD Health Team`,
  });

  console.log(`Subscriptions paused and email sent for user ${userId} due to payment failure`);
}