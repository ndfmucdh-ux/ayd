import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all active subscriptions with pill tracking enabled
    const allSubs = await base44.asServiceRole.entities.Subscription.filter({ status: 'active' });

    const lowSupplySubs = allSubs.filter(s =>
      s.pillsRemaining !== null &&
      s.pillsRemaining !== undefined &&
      s.pillsRemaining <= 7 &&
      !s.lowSupplyAlertSent
    );

    let emailsSent = 0;

    for (const sub of lowSupplySubs) {
      // Get user info
      const users = await base44.asServiceRole.entities.User.filter({ id: sub.userId });
      const user = users[0];
      if (!user?.email) continue;

      const daysLeft = sub.dailyDoses > 0 ? Math.floor(sub.pillsRemaining / sub.dailyDoses) : sub.pillsRemaining;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject: `⚠️ Low supply alert: ${sub.productName}`,
        body: `
Hi ${user.full_name || 'there'},

Your supply of <strong>${sub.productName}</strong> is running low!

• Pills remaining: ${sub.pillsRemaining}
• Estimated days left: ~${daysLeft} day${daysLeft !== 1 ? 's' : ''}
• Your next delivery: ${sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : 'scheduled'}

To make sure you never run out, you can:
- Adjust your subscription frequency
- Order an extra bottle now

Stay consistent with your wellness routine! 🌿

— The AYD Health Team
        `.trim(),
      });

      // Mark alert as sent so we don't spam
      await base44.asServiceRole.entities.Subscription.update(sub.id, { lowSupplyAlertSent: true });
      emailsSent++;
    }

    return Response.json({ success: true, checked: allSubs.length, alertsSent: emailsSent });
  } catch (error) {
    console.error('checkLowSupplyAlerts error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});