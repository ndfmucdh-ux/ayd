import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Scheduled weekly — emails each user a summary of their LoyaltyTransaction activity
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    // Get all recent loyalty transactions
    const allTx = await base44.asServiceRole.entities.LoyaltyTransaction.list('-created_date', 500);
    const recentTx = allTx.filter(tx => new Date(tx.created_date) >= oneWeekAgo);

    if (recentTx.length === 0) {
      console.log('No loyalty transactions this week.');
      return Response.json({ sent: 0 });
    }

    // Group by userId
    const byUser = {};
    for (const tx of recentTx) {
      if (!tx.userId) continue;
      if (!byUser[tx.userId]) byUser[tx.userId] = [];
      byUser[tx.userId].push(tx);
    }

    let sent = 0;
    for (const [userId, txList] of Object.entries(byUser)) {
      const users = await base44.asServiceRole.entities.User.filter({ id: userId });
      if (!users[0]?.email) continue;
      const user = users[0];

      const profiles = await base44.asServiceRole.entities.UserProfile.filter({ userId });
      const profile = profiles[0] || {};
      const totalEarned = txList.filter(t => t.type !== 'redeemed').reduce((s, t) => s + (t.points || 0), 0);
      const totalRedeemed = txList.filter(t => t.type === 'redeemed').reduce((s, t) => s + (t.points || 0), 0);

      const txRows = txList.map(tx => {
        const sign = tx.type === 'redeemed' ? '-' : '+';
        const date = new Date(tx.created_date).toLocaleDateString();
        return `  ${sign}${tx.points} pts — ${tx.reason || tx.type} (${date})`;
      }).join('\n');

      const body = `Hi ${user.full_name || 'there'},

Here's your weekly loyalty activity summary from AYD Health:

📊 This Week's Summary
  Earned: +${totalEarned} pts
  Redeemed: -${totalRedeemed} pts
  Net: +${totalEarned - totalRedeemed} pts
  Current Balance: ${profile.loyaltyPoints || 0} pts (${profile.loyaltyTier || 'Bronze'} tier)

📋 Transactions
${txRows}

Keep up the great work! Every check-in and purchase brings you closer to your next reward.

— The AYD Health Team
https://ayd-nature-sync.base44.app`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        from_name: 'AYD Health',
        subject: '🌿 Your Weekly Loyalty Report',
        body,
      });
      sent++;
      console.log(`Weekly loyalty report sent to ${user.email}`);
    }

    return Response.json({ sent });
  } catch (error) {
    console.error('weeklyLoyaltyReport error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});