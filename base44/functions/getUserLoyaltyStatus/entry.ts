import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ userId: user.id });
    
    if (profiles.length === 0) {
      return Response.json({
        points: 0,
        tier: 'Bronze',
        streak: 0,
        nextTier: 'Silver',
        pointsToNextTier: 500,
        recentTransactions: []
      });
    }

    const profile = profiles[0];
    const points = profile.loyaltyPoints || 0;

    const tiers = [
      { name: 'Bronze', min: 0, max: 499, perks: ['5% birthday discount', 'Early access to new products'] },
      { name: 'Silver', min: 500, max: 1999, perks: ['10% subscription discount', 'Free shipping on orders $50+', 'Priority support'] },
      { name: 'Gold', min: 2000, max: 4999, perks: ['15% subscription discount', 'Free shipping always', 'Exclusive bundles', 'Monthly wellness box'] },
      { name: 'Platinum', min: 5000, max: Infinity, perks: ['20% off everything', 'Free priority shipping', 'Personal wellness advisor', 'Quarterly gift box', 'Early product launches'] }
    ];

    const currentTierData = tiers.find(t => points >= t.min && points <= t.max);
    const nextTierData = tiers.find(t => t.min > points);

    const pointsToNextTier = nextTierData ? nextTierData.min - points : 0;
    const tierProgress = nextTierData 
      ? Math.round(((points - currentTierData.min) / (nextTierData.min - currentTierData.min)) * 100)
      : 100;

    // Handle daily streak check-in
    const today = new Date().toISOString().split('T')[0];
    const lastCheckIn = profile.lastCheckIn;
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    let streak = profile.streak || 0;
    let streakBonusEarned = 0;

    if (lastCheckIn === today) {
      // Already checked in today
    } else if (lastCheckIn === yesterday) {
      // Continue streak
      streak += 1;
      streakBonusEarned = Math.min(streak * 5, 50); // 5 pts/day, max 50
      await base44.asServiceRole.entities.UserProfile.update(profile.id, {
        streak,
        lastCheckIn: today,
        loyaltyPoints: points + streakBonusEarned
      });
      if (streakBonusEarned > 0) {
        await base44.asServiceRole.entities.LoyaltyTransaction.create({
          userId: user.id,
          points: streakBonusEarned,
          type: 'checkin',
          reason: `${streak}-day check-in streak bonus`
        });
      }
    } else {
      // Streak broken or first time
      streak = 1;
      streakBonusEarned = 5;
      await base44.asServiceRole.entities.UserProfile.update(profile.id, {
        streak: 1,
        lastCheckIn: today,
        loyaltyPoints: points + 5
      });
      await base44.asServiceRole.entities.LoyaltyTransaction.create({
        userId: user.id,
        points: 5,
        type: 'checkin',
        reason: 'Daily check-in'
      });
    }

    const transactions = await base44.asServiceRole.entities.LoyaltyTransaction.filter(
      { userId: user.id },
      '-created_date',
      10
    );

    return Response.json({
      points: points + streakBonusEarned,
      tier: profile.loyaltyTier || 'Bronze',
      tierPerks: currentTierData?.perks || [],
      streak,
      nextTier: nextTierData?.name || null,
      pointsToNextTier,
      tierProgress,
      streakBonusEarned,
      recentTransactions: transactions
    });
  } catch (error) {
    console.error('getUserLoyaltyStatus error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});