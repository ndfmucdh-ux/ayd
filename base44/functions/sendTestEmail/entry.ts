import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { renderPurchaseEmail, SITE_BASE } from '../../shared/emailTemplate.ts';

// Test sender — renders the PURCHASE thank-you email with sample data and sends
// to endofchaos77@gmail.com (or { to } override). Callable via POST from the
// dashboard or base44.functions.invoke('sendTestEmail', { to? }).
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const to = body.to || 'endofchaos77@gmail.com';

    // Pull real products from the DB for authentic images + deep links
    const all = await base44.asServiceRole.entities.Product.list('-created_date', 100);
    const find = (frag) => all.find(p => (p.name || '').toLowerCase().includes(frag.toLowerCase()));
    const moringa = find('moringa 1500') || find('moringa');
    const ashwagandha = find('ashwagandha');
    const magnesium = find('magnesium complex') || find('magnesium');

    const sampleItems = [{
      name: moringa?.name || 'Moringa 1500MG',
      qty: 2,
      price: moringa?.salePrice || moringa?.price || 24.99,
      image: moringa?.imageURL || '',
      category: moringa?.category,
      productId: moringa?.id,
    }];

    const suggestions = [ashwagandha, magnesium]
      .filter(Boolean)
      .map(p => ({
        name: p.name,
        category: p.category || 'Wellness',
        price: p.salePrice || p.price,
        image: p.imageURL || '',
        url: `${SITE_BASE}/product/${p.id}`,
      }));

    const subtotal = sampleItems.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = 0;
    const total = subtotal + shipping;

    const { html, text } = renderPurchaseEmail({
      firstName: 'Daniel',
      orderNumber: 'AYD-10428',
      items: sampleItems,
      subtotal,
      shipping,
      total,
      orderUrl: `${SITE_BASE}/orders`,
      suggestions,
      subscribeUrl: `${SITE_BASE}/shop`,
      shopUrl: `${SITE_BASE}/shop`,
      learnUrl: `${SITE_BASE}/learn`,
      accountUrl: `${SITE_BASE}/profile`,
    });

    await base44.asServiceRole.integrations.Core.SendEmail({
      to,
      from_name: 'AYD Health',
      subject: 'Gracias por tu compra — AYD Health 🌿',
      body: html,
    });

    console.log(`Test purchase email sent to ${to} (suggestions: ${suggestions.length})`);
    return Response.json({
      sent: true,
      to,
      orderNumber: 'AYD-10428',
      items: sampleItems.length,
      suggestions: suggestions.length,
      plainTextPreview: text.slice(0, 200) + '…',
    });
  } catch (error) {
    console.error('sendTestEmail error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});