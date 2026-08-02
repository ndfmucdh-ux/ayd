import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { renderWelcomeEmail, SITE_BASE } from '../../shared/emailTemplate.ts';

// Triggered by entity automation on UserProfile create — sends a rich bilingual
// (ES primary) welcome email with best-seller suggestions.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    const userId = payload?.data?.userId || payload?.event?.entity_id;
    if (!userId) return Response.json({ error: 'No userId' }, { status: 400 });

    const users = await base44.asServiceRole.entities.User.filter({ id: userId });
    if (!users[0]?.email) return Response.json({ skipped: true });
    const user = users[0];
    const firstName = (user.full_name || '').split(' ')[0] || 'amigo';

    // 2–3 best-sellers as starter suggestions
    const bestSellers = await base44.asServiceRole.entities.Product.filter({ isBestSeller: true }, '-rating', 3);
    const suggestions = bestSellers.slice(0, 3).map(p => ({
      name: p.name,
      category: p.category || 'Wellness',
      price: p.salePrice || p.price,
      image: p.imageURL || '',
      url: `${SITE_BASE}/product/${p.id}`,
    }));

    const { html, text } = renderWelcomeEmail({
      firstName,
      suggestions,
      shopUrl: `${SITE_BASE}/shop`,
      subscribeUrl: `${SITE_BASE}/shop`,
      learnUrl: `${SITE_BASE}/learn`,
      accountUrl: `${SITE_BASE}/profile`,
    });

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      from_name: 'AYD Health',
      subject: 'Bienvenido a AYD Health',
      body: html,
    });

    console.log(`Rich welcome email sent to ${user.email} (suggestions: ${suggestions.length})`);
    return Response.json({ sent: true });
  } catch (error) {
    console.error('welcomeNewUser error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});