import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Runs daily — sends a review request email 3 days after an order is delivered
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const targetDate = threeDaysAgo.toISOString().split('T')[0];

    // Find orders delivered around 3 days ago
    const allOrders = await base44.asServiceRole.entities.Order.filter({ status: 'delivered' }, '-updated_date', 200);
    const targetOrders = allOrders.filter(order => {
      const updated = new Date(order.updated_date).toISOString().split('T')[0];
      return updated === targetDate;
    });

    if (targetOrders.length === 0) {
      console.log('No orders to review today.');
      return Response.json({ sent: 0 });
    }

    let sent = 0;
    for (const order of targetOrders) {
      if (!order.userId) continue;
      const users = await base44.asServiceRole.entities.User.filter({ id: order.userId });
      if (!users[0]?.email) continue;
      const user = users[0];

      const itemNames = order.items?.slice(0, 3).map(i => i.productName).join(', ') || 'your supplements';

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        from_name: 'AYD Health',
        subject: `⭐ How are you feeling? Share your review!`,
        body: `Hi ${user.full_name || 'there'},

It's been a few days since your order arrived — we hope you're loving your supplements!

Your order included: ${itemNames}

We'd love to hear how ${itemNames} ${order.items?.length === 1 ? 'is' : 'are'} working for you. Your review helps other health-conscious shoppers make the best choice for their wellness journey.

👉 Leave a review: https://ayd-nature-sync.base44.app/orders

As a thank you, writing a review earns you 25 loyalty points! 🌿

— The AYD Health Team`,
      });
      sent++;
      console.log(`Review request sent to ${user.email} for order ${order.id}`);
    }

    return Response.json({ sent });
  } catch (error) {
    console.error('orderReviewRequest error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});