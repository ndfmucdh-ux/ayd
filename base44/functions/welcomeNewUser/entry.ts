import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Triggered by entity automation on UserProfile create
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    const userId = payload?.data?.userId || payload?.event?.entity_id;
    if (!userId) return Response.json({ error: 'No userId' }, { status: 400 });

    const users = await base44.asServiceRole.entities.User.filter({ id: userId });
    if (!users[0]?.email) return Response.json({ skipped: true });
    const user = users[0];

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      from_name: 'AYD Health',
      subject: '🌿 Welcome to AYD Health — Your Wellness Journey Starts Now',
      body: `Hi ${user.full_name || 'there'},

Welcome to AYD Health! We're so excited to have you on board.

Your health profile has been created — here's how to get the most out of your experience:

🧬 Complete Your Health Quiz
  → Get personalized supplement recommendations tailored to your goals

🛒 Explore Our Shop
  → Browse lab-tested natural supplements with verified reviews

📅 Set Up a Subscription
  → Save 15% and never run out of your favorite supplements

🏆 Earn Loyalty Points
  → Every purchase, check-in, and review earns you rewards

🌟 Track Your Progress
  → Monitor your supplement consistency and energy levels in the Health Tracker

👉 Get started: https://ayd-nature-sync.base44.app

If you ever have questions, just reply to this email. We're here to help you thrive!

— The AYD Health Team`,
    });

    console.log(`Welcome email sent to ${user.email}`);
    return Response.json({ sent: true });
  } catch (error) {
    console.error('welcomeNewUser error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});