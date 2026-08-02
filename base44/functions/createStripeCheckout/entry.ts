import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { items, shippingAddress, promoCode, discount = 0, freeShipping = false } = await req.json();

    if (!items || items.length === 0) {
      return Response.json({ error: 'No items provided' }, { status: 400 });
    }

    const origin = req.headers.get('origin') || 'https://app.base44.com';

    // Register the merchant domain for Apple Pay (best-effort, idempotent).
    // Auto-enables the Apple Pay button for iOS buyers; errors are logged, never block checkout.
    const appleHost = origin.replace(/^https?:\/\//, '').split('/')[0];
    if (appleHost) {
      try {
        const registered = await stripe.applePayDomains.list().catch(() => ({ data: [] }));
        if (!registered.data.some(d => d.domain_name === appleHost)) {
          await stripe.applePayDomains.create({ domain_name: appleHost });
          console.log(`Apple Pay domain registered: ${appleHost}`);
        }
      } catch (err) {
        console.warn('Apple Pay domain registration skipped:', err.message);
      }
    }

    // Build line items for Stripe
    const lineItems = items.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.productName,
          images: item.productImage ? [item.productImage] : [],
          description: item.isSubscription ? `Subscription · ${item.subscriptionInterval || 'monthly'} delivery` : undefined,
        },
        unit_amount: Math.round(item.price * 100), // cents
        ...(item.isSubscription ? {
          recurring: {
            interval: item.subscriptionInterval === 'bimonthly' ? 'month' : 
                      item.subscriptionInterval === 'quarterly' ? 'month' : 'month',
            interval_count: item.subscriptionInterval === 'bimonthly' ? 2 :
                            item.subscriptionInterval === 'quarterly' ? 3 : 1,
          }
        } : {})
      },
      quantity: item.quantity,
    }));

    // Add shipping as a line item if applicable
    if (!freeShipping) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Shipping' },
          unit_amount: 799, // $7.99
        },
        quantity: 1,
      });
    }

    // Determine mode: subscription if any item is a subscription, otherwise payment
    const hasSubscription = items.some(i => i.isSubscription);
    const mode = hasSubscription ? 'subscription' : 'payment';

    // Build session params
    const sessionParams = {
      mode,
      line_items: lineItems,
      // Enable Apple Pay, Google Pay, and card payments
      payment_method_types: mode === 'subscription'
        ? ['card']  // subscriptions don't support wallets in Stripe
        : ['card', 'link'],
      payment_method_options: mode !== 'subscription' ? {
        card: {
          request_three_d_secure: 'automatic',
        }
      } : undefined,
      // Apple Pay / Google Pay are enabled automatically via Stripe's Payment Element
      // when wallet-compatible payment methods are included
      success_url: `${origin}/checkout?stripe=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
      shipping_address_collection: {
        allowed_countries: ['US', 'CA', 'MX'],
      },
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        promo_code: promoCode || '',
      },
      custom_text: {
        submit: { message: 'Your order will ship within 2-3 business days.' }
      }
    };

    // Add discount coupon if promo applied
    if (discount > 0 && promoCode) {
      // Create a one-time coupon for this session
      const coupon = await stripe.coupons.create({
        amount_off: Math.round(discount * 100),
        currency: 'usd',
        duration: 'once',
        name: `Promo: ${promoCode}`,
      });
      sessionParams.discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    console.log(`Stripe session created: ${session.id}, mode: ${mode}, items: ${items.length}`);
    return Response.json({ url: session.url, sessionId: session.id });

  } catch (error) {
    console.error('Stripe checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});