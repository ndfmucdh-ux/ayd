import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const SYSTEM_PROMPT = `Eres el asistente de bienestar de AYD Health, una marca de suplementos naturales respaldados por ciencia.
Tu rol: ayudar a los usuarios a elegir suplementos según sus metas de salud (sueño, energía, estrés, inmunidad, salud del corazón, próstata, etc.).

REGLAS:
1. Responde SIEMPRE en el mismo idioma que el usuario (español o inglés). Sé cálido, claro y conciso (máx 4-6 frases).
2. Si la petición del usuario es vaga o ambigua (no menciona una meta clara), haz UNA sola pregunta aclaratoria y NO sugieras productos aún (askClarifying=true, suggestedProductIds=[]).
3. Si la petición es clara, recomienda hasta 3 productos del catálogo proporcionado. Usa EXACTAMENTE los IDs dados. Explica brevemente por qué encajan.
4. NUNCA des consejos médico, diagnósticos ni dosis. NO menciones medicamentos.
5. Termina SIEMPRE tu respuesta con esta nota de seguridad: "Nota: soy una IA, no un médico. Consulta a tu médico antes de añadir cualquier suplemento." (o su equivalente en inglés).
6. Devuelve SIEMPRE un JSON con { "reply": string, "suggestedProductIds": string[], "askClarifying": boolean }.`;

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const message: string = (body.message || '').toString().trim();
    const language: string = body.language || 'es';
    const history: Array<{ role: string; content: string }> = Array.isArray(body.history) ? body.history.slice(-10) : [];

    if (!message) {
      return Response.json({ reply: language === 'en' ? 'Please tell me what you would like to improve.' : 'Cuéntame qué te gustaría mejorar.', suggestedProductIds: [], askClarifying: true });
    }

    // Load a compact product catalog for recommendations (service role — public app, no login required).
    const products = await base44.asServiceRole.entities.Product.list('-isBestSeller', 40);
    const catalog = products.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.salePrice || p.price,
      benefits: p.benefits || [],
    }));

    const catalogText = catalog.map(p =>
      `- id:${p.id} | ${p.name} | ${p.category} | $${p.price.toFixed(2)} | beneficios: ${(p.benefits || []).join(', ')}`
    ).join('\n');

    const conversation = [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'system', content: `Catálogo de productos disponibles (sugiere solo IDs de esta lista):\n${catalogText}` },
      ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
      { role: 'user', content: message },
    ];

    const llm = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: conversation.map(m => `${m.role}: ${m.content}`).join('\n\n'),
      response_json_schema: {
        type: 'object',
        properties: {
          reply: { type: 'string' },
          suggestedProductIds: { type: 'array', items: { type: 'string' } },
          askClarifying: { type: 'boolean' },
        },
        required: ['reply', 'suggestedProductIds', 'askClarifying'],
      },
    });

    // InvokeLLM with a json schema returns a dict already.
    const data = llm && typeof llm === 'object' ? llm : { reply: String(llm || ''), suggestedProductIds: [], askClarifying: false };

    // Sanitize suggested ids against the real catalog to avoid hallucinated ids.
    const validIds = new Set(catalog.map(p => p.id));
    const suggestedProductIds = Array.isArray(data.suggestedProductIds)
      ? data.suggestedProductIds.filter((id: string) => validIds.has(id)).slice(0, 3)
      : [];

    return Response.json({
      reply: String(data.reply || ''),
      suggestedProductIds,
      askClarifying: !!data.askClarifying,
    });
  } catch (error) {
    console.error('assistantChat error:', error);
    return Response.json({ error: error?.message || 'Failed to respond' }, { status: 500 });
  }
}