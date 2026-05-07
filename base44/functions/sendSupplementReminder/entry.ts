import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// This function is called by a scheduled automation to send supplement reminders.
// It checks which users have active subscriptions and haven't checked in today,
// then sends them a gentle email reminder.

const TODAY = new Date().toISOString().split('T')[0];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Must be admin or called from automation (service role)
    const allSubs = await base44.asServiceRole.entities.Subscription.filter({ status: 'active' });

    if (allSubs.length === 0) {
      console.log('No active subscriptions found.');
      return Response.json({ sent: 0 });
    }

    // Group subs by userId
    const byUser = {};
    for (const sub of allSubs) {
      if (!sub.userId || sub.userId === 'guest') continue;
      if (!byUser[sub.userId]) byUser[sub.userId] = [];
      byUser[sub.userId].push(sub);
    }

    let sent = 0;
    for (const [userId, subs] of Object.entries(byUser)) {
      // Check if user has already checked in all supplements today
      const notChecked = subs.filter(s => s.lastCheckinDate !== TODAY);
      if (notChecked.length === 0) continue; // all done, no reminder needed

      // Fetch user email
      const users = await base44.asServiceRole.entities.User.filter({ id: userId });
      if (users.length === 0) continue;
      const user = users[0];
      if (!user.email) continue;

      const productNames = notChecked.map(s => s.productName).filter(Boolean);
      const listText = productNames.length > 0
        ? productNames.join(', ')
        : `${notChecked.length} supplement${notChecked.length > 1 ? 's' : ''}`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        from_name: 'AYD Health',
        subject: '🌿 Time for your daily supplements!',
        body: `Hi ${user.full_name || 'there'},\n\nJust a gentle reminder — you haven't checked in your supplements today:\n\n${listText}\n\nStaying consistent is the key to reaching your health goals. Open the app to check them off!\n\n— The AYD Health Team\n\nhttps://ayd-nature-sync.base44.app`,
      });

      sent++;
      console.log(`Reminder sent to ${user.email} for ${notChecked.length} supplements`);
    }

    return Response.json({ sent, usersChecked: Object.keys(byUser).length });
  } catch (error) {
    console.error('sendSupplementReminder error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});