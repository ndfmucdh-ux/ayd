import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { healthProfile } = await req.json();

    const prompt = `You are a certified wellness expert for AYD Health, a premium natural supplements brand from Kissimmee, FL.
    
Create a personalized "Harmony Stack" of 3-5 supplements based on this health profile:
${JSON.stringify(healthProfile, null, 2)}

Available AYD products:
- NAD+ ($35) - Energy, anti-aging, cellular repair
- Ashwagandha 2100mg ($20) - Stress relief, cortisol reduction, sleep
- Resveratrol 350mg ($35) - Antioxidant, heart health, anti-aging
- Moringa ($20) - Immunity, energy, anti-inflammatory
- Ashwameric ($20) - Anti-inflammatory, joint health, turmeric+ashwagandha blend
- Magnesium Complex ($35) - Sleep, muscle recovery, heart health, stress
- ProstaCare 1000mg ($35) - Prostate health, urinary function

Return ONLY valid JSON in this exact format:
{
  "stack": [
    {
      "productName": "string",
      "reason": "string (1-2 sentences, science-backed)",
      "suggestedDose": "string",
      "priority": "primary" | "secondary"
    }
  ],
  "personalizedMessage": "string (warm, encouraging 1-sentence message)"
}`;

    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })
    });

    if (!openaiRes.ok) {
      const err = await openaiRes.text();
      console.error('OpenAI error:', err);
      return Response.json({ error: 'AI service unavailable' }, { status: 503 });
    }

    const data = await openaiRes.json();
    const harmonyStack = JSON.parse(data.choices[0].message.content);

    // Persist to UserProfile
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ userId: user.id });
    if (profiles.length > 0) {
      await base44.asServiceRole.entities.UserProfile.update(profiles[0].id, {
        harmonyStack: harmonyStack.stack,
        quizCompleted: true
      });
    }

    return Response.json(harmonyStack);
  } catch (error) {
    console.error('personalizeHarmonyStack error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});