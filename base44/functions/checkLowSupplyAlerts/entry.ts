import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Days before estimated runout to trigger the alert (based on subscription interval)
function getAlertThresholdDays(interval) {
  if (interval === 'monthly') return 10;
  if (interval === 'bimonthly') return 14;
  if (interval === 'quarterly') return 21;
  return 10; // default
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all active subscriptions
    const allSubs = await base44.asServiceRole.entities.Subscription.filter({ status: 'active' });
    console.log(`Checking ${allSubs.length} active subscriptions for low supply...`);

    let emailsSent = 0;
    const alerted = [];

    for (const sub of allSubs) {
      // Skip if already alerted and not yet restocked
      if (sub.lowSupplyAlertSent) continue;

      // Require pill tracking data to be meaningful
      if (sub.pillsRemaining == null || !sub.dailyDoses) continue;

      const dailyDoses = sub.dailyDoses ?? 1;
      const daysLeft = dailyDoses > 0 ? Math.floor(sub.pillsRemaining / dailyDoses) : null;
      if (daysLeft === null) continue;

      // Dynamic threshold based on subscription interval so user gets the alert
      // early enough to reorder before their next delivery date
      const threshold = getAlertThresholdDays(sub.interval);
      if (daysLeft > threshold) continue;

      // Get user email
      const users = await base44.asServiceRole.entities.User.filter({ id: sub.userId });
      const user = users[0];
      if (!user?.email) {
        console.warn(`No email found for userId ${sub.userId}`);
        continue;
      }

      console.log(`Sending low supply alert to ${user.email} for ${sub.productName} (~${daysLeft} days left, threshold: ${threshold})`);

      const nextDelivery = sub.nextBillingDate
        ? new Date(sub.nextBillingDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
        : 'your next scheduled delivery';

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        subject: `⚠️ Running low: ${sub.productName} (~${daysLeft} day${daysLeft !== 1 ? 's' : ''} left)`,
        body: `
Hi ${user.full_name || 'there'},

Your supply of <strong>${sub.productName}</strong> is running low!

<strong>Supply Status:</strong>
• Pills remaining: ${sub.pillsRemaining}
• Daily doses: ${dailyDoses}
• Estimated days left: ~${daysLeft} day${daysLeft !== 1 ? 's' : ''}
• Subscription interval: ${sub.interval}
• Next scheduled delivery: ${nextDelivery}

Based on your current usage rate of ${dailyDoses} dose${dailyDoses > 1 ? 's' : ''}/day,
you may run out <strong>${threshold - daysLeft >= 0 ? `${threshold - daysLeft} days before` : 'around'} your next delivery</strong>.

You can:
  • Adjust your delivery frequency to get it sooner
  • Order an extra bottle now to bridge the gap

Stay consistent with your wellness routine! 🌿

— The AYD Health Team
        `.trim(),
      });

      await base44.asServiceRole.entities.Subscription.update(sub.id, { lowSupplyAlertSent: true });
      emailsSent++;
      alerted.push({ productName: sub.productName, daysLeft, userId: sub.userId });
    }

    console.log(`Done. Alerts sent: ${emailsSent}`);
    return Response.json({ success: true, checked: allSubs.length, alertsSent: emailsSent, alerted });
  } catch (error) {
    console.error('checkLowSupplyAlerts error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});