import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Runs daily — sends a reminder 2 days before subscription renewal
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 2);
    const targetStr = targetDate.toISOString().split('T')[0];

    const allSubs = await base44.asServiceRole.entities.Subscription.filter({ status: 'active' });
    const dueSubs = allSubs.filter(s => s.nextBillingDate === targetStr);

    if (dueSubs.length === 0) {
      console.log('No subscriptions renewing in 2 days.');
      return Response.json({ sent: 0 });
    }

    let sent = 0;
    for (const sub of dueSubs) {
      if (!sub.userId) continue;
      const users = await base44.asServiceRole.entities.User.filter({ id: sub.userId });
      if (!users[0]?.email) continue;
      const user = users[0];

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        from_name: 'AYD Health',
        subject: `⏰ Your ${sub.productName} subscription renews in 2 days`,
        body: `Hi ${user.full_name || 'there'},

Just a heads-up — your ${sub.productName} subscription is set to renew on ${sub.nextBillingDate}.

📦 Renewal Details
  Product: ${sub.productName}
  Amount: $${sub.price?.toFixed(2)}
  Frequency: ${sub.interval}

If you'd like to pause or cancel before renewal, you can manage your subscription in the app:
👉 https://ayd-nature-sync.base44.app/profile/subscriptions

Otherwise, your next order will ship automatically. Thank you for staying consistent with your wellness journey!

— The AYD Health Team`,
      });
      sent++;
      console.log(`Renewal reminder sent to ${user.email} for ${sub.productName}`);
    }

    return Response.json({ sent, checked: dueSubs.length });
  } catch (error) {
    console.error('subscriptionRenewalReminder error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});