import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { sleepData, energyData } = await req.json();

    const prompt = `You are a wellness expert for AYD Health supplements. Based on health data:
- Average sleep: ${sleepData?.avgSleep || 'unknown'} hours/night
- Sleep quality: ${sleepData?.quality || 'unknown'}
- Energy level: ${energyData?.level || 'unknown'}
- Exercise frequency: ${energyData?.exerciseFrequency || 'unknown'}

Recommend 1-2 AYD Health supplements from this list:
- Magnesium Complex ($35) - improves sleep quality, reduces cortisol, muscle recovery
- Ashwagandha 2100mg ($20) - reduces stress, improves sleep onset, balances cortisol
- NAD+ ($35) - boosts cellular energy, fights fatigue
- Moringa ($20) - sustained energy, nutrient-dense superfood

Return ONLY valid JSON:
{
  "recommendations": [
    {
      "productName": "string",
      "reason": "string (personalized, data-driven, 2 sentences max)",
      "urgency": "high" | "moderate",
      "expectedBenefit": "string (specific outcome, e.g., '+1.2h sleep quality')"
    }
  ],
  "insight": "string (1 sentence summary of their health pattern)"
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
        temperature: 0.6,
        response_format: { type: 'json_object' }
      })
    });

    const data = await openaiRes.json();
    const result = JSON.parse(data.choices[0].message.content);

    return Response.json(result);
  } catch (error) {
    console.error('healthKitSuggestion error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});