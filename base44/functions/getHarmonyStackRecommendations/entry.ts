import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Rule-based supplement matching engine
// Maps health goals + sleep data → supplement categories → specific products
const GOAL_RULES = {
  'Energy': {
    categories: ['Energy', 'General Wellness'],
    keywords: ['energy', 'NAD', 'moringa', 'fatigue'],
    weight: 10
  },
  'Stress Relief': {
    categories: ['Stress Relief'],
    keywords: ['ashwagandha', 'stress', 'cortisol', 'adaptogen'],
    weight: 10
  },
  'Better Sleep': {
    categories: ['Sleep'],
    keywords: ['magnesium', 'sleep', 'rest', 'insomnia'],
    weight: 10
  },
  'Immunity Boost': {
    categories: ['Immunity'],
    keywords: ['moringa', 'immunity', 'vitamin', 'immune'],
    weight: 10
  },
  'Heart Health': {
    categories: ['Heart Health', 'Antioxidant'],
    keywords: ['resveratrol', 'heart', 'cardiovascular'],
    weight: 10
  },
  'Anti-Aging': {
    categories: ['Antioxidant', 'Energy'],
    keywords: ['resveratrol', 'NAD', 'antioxidant', 'aging'],
    weight: 10
  },
  'Mental Clarity': {
    categories: ['Energy', 'Stress Relief'],
    keywords: ['NAD', 'ashwagandha', 'focus', 'cognitive'],
    weight: 10
  },
  'Muscle Recovery': {
    categories: ['Bone & Joint', 'Sleep'],
    keywords: ['magnesium', 'ashwameric', 'joint', 'recovery'],
    weight: 10
  },
  'Prostate Health': {
    categories: ['Prostate'],
    keywords: ['prostacare', 'prostate', 'urinary'],
    weight: 10
  },
  'Weight Management': {
    categories: ['Energy', 'General Wellness'],
    keywords: ['moringa', 'energy', 'metabolism'],
    weight: 8
  }
};

// Sleep-based bonus rules
function getSleepBonusCategories(sleepHours, energyLevel) {
  const bonuses = [];
  if (sleepHours < 6) {
    bonuses.push({ category: 'Sleep', reason: `You average only ${sleepHours}h of sleep — Magnesium Complex can improve sleep onset and quality.` });
    bonuses.push({ category: 'Energy', reason: `Short sleep drives fatigue — NAD+ supports cellular energy even on less rest.` });
  } else if (sleepHours < 7) {
    bonuses.push({ category: 'Sleep', reason: `Slightly under-rested at ${sleepHours}h — Magnesium supports deeper, more restorative sleep cycles.` });
  }
  if (energyLevel === 'low') {
    bonuses.push({ category: 'Energy', reason: `Low energy levels strongly correlate with NAD+ depletion — supplementing can restore cellular vitality.` });
    bonuses.push({ category: 'Stress Relief', reason: `Low energy often goes hand-in-hand with elevated cortisol — Ashwagandha addresses both.` });
  } else if (energyLevel === 'moderate') {
    bonuses.push({ category: 'Energy', reason: `Moderate energy suggests room for optimization — Moringa provides 92 nutrients for sustained vitality.` });
  }
  return bonuses;
}

// Lifestyle-based bonus rules
function getLifestyleBonusCategories(lifestyle) {
  if (lifestyle === 'very_active' || lifestyle === 'active') {
    return [
      { category: 'Bone & Joint', reason: `High activity increases inflammation — Ashwameric's curcumin + ashwagandha combination accelerates recovery.` },
      { category: 'Sleep', reason: `Active training requires deeper sleep for muscle repair — Magnesium enhances sleep architecture.` }
    ];
  }
  if (lifestyle === 'sedentary') {
    return [
      { category: 'Energy', reason: `Sedentary lifestyle can reduce mitochondrial efficiency — NAD+ or Moringa can help restore natural energy.` }
    ];
  }
  return [];
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { goals = [], sleepHours = 7, energyLevel = 'moderate', lifestyle = 'lightly_active', age } = await req.json();

    if (goals.length === 0) {
      return Response.json({ error: 'At least one health goal is required' }, { status: 400 });
    }

    // Fetch all products
    const allProducts = await base44.asServiceRole.entities.Product.list('-isBestSeller', 50);

    if (allProducts.length === 0) {
      return Response.json({ error: 'No products available' }, { status: 404 });
    }

    // Score each product
    const scoreMap = new Map(); // productId → { product, score, reasons }

    // Apply goal-based scoring
    for (const goal of goals) {
      const rule = GOAL_RULES[goal];
      if (!rule) continue;

      for (const product of allProducts) {
        const matchesCategory = rule.categories.includes(product.category);
        const matchesKeyword = rule.keywords.some(kw =>
          product.name.toLowerCase().includes(kw.toLowerCase()) ||
          product.benefits?.some(b => b.toLowerCase().includes(kw.toLowerCase())) ||
          product.ingredients?.some(i => i.toLowerCase().includes(kw.toLowerCase()))
        );

        if (matchesCategory || matchesKeyword) {
          const existing = scoreMap.get(product.id) || { product, score: 0, reasons: [], goals: [] };
          existing.score += rule.weight;
          existing.goals.push(goal);
          if (!scoreMap.has(product.id)) scoreMap.set(product.id, existing);
        }
      }
    }

    // Apply sleep/energy bonus scoring
    const sleepBonuses = getSleepBonusCategories(sleepHours, energyLevel);
    for (const bonus of sleepBonuses) {
      for (const product of allProducts) {
        if (product.category === bonus.category) {
          const existing = scoreMap.get(product.id) || { product, score: 0, reasons: [], goals: [] };
          existing.score += 5;
          existing.reasons.push(bonus.reason);
          if (!scoreMap.has(product.id)) scoreMap.set(product.id, existing);
        }
      }
    }

    // Apply lifestyle bonus scoring
    const lifestyleBonuses = getLifestyleBonusCategories(lifestyle);
    for (const bonus of lifestyleBonuses) {
      for (const product of allProducts) {
        if (product.category === bonus.category) {
          const existing = scoreMap.get(product.id) || { product, score: 0, reasons: [], goals: [] };
          existing.score += 4;
          existing.reasons.push(bonus.reason);
          if (!scoreMap.has(product.id)) scoreMap.set(product.id, existing);
        }
      }
    }

    // Age-based adjustments
    if (age) {
      const ageNum = parseInt(age);
      for (const [id, entry] of scoreMap) {
        if (ageNum >= 40 && (entry.product.category === 'Prostate' || entry.product.category === 'Antioxidant' || entry.product.name.includes('NAD'))) {
          entry.score += 6;
        }
        if (ageNum >= 50 && entry.product.category === 'Bone & Joint') {
          entry.score += 5;
        }
      }
    }

    // Sort by score descending, take top 4
    const ranked = Array.from(scoreMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    // Build final stack with human-readable reasons
    const stack = ranked.map((entry, idx) => {
      const goalReasons = entry.goals.length > 0
        ? `Matched your goal${entry.goals.length > 1 ? 's' : ''}: ${entry.goals.join(', ')}.`
        : '';
      const dataReason = entry.reasons[0] || '';
      const combinedReason = [goalReasons, dataReason].filter(Boolean).join(' ');

      return {
        productId: entry.product.id,
        productName: entry.product.name,
        price: entry.product.salePrice || entry.product.price,
        imageURL: entry.product.imageURL,
        category: entry.product.category,
        reason: combinedReason || `Recommended based on your wellness profile.`,
        suggestedDose: entry.product.suggestedUse || 'As directed on label.',
        priority: idx < 2 ? 'primary' : 'secondary',
        score: entry.score,
        isSubscriptionEligible: entry.product.isSubscriptionEligible
      };
    });

    // Generate a personalized message
    const topGoal = goals[0] || 'wellness';
    const sleepNote = sleepHours < 6.5 ? ' prioritizing sleep restoration,' : '';
    const personalizedMessage = `Based on your ${goals.slice(0, 2).join(' & ')} goals${sleepNote} we've matched ${stack.length} supplements from AYD's science-backed catalog just for you.`;

    // Persist to UserProfile
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ userId: user.id });
    if (profiles.length > 0) {
      await base44.asServiceRole.entities.UserProfile.update(profiles[0].id, {
        harmonyStack: stack,
        quizCompleted: true
      });
    } else {
      await base44.asServiceRole.entities.UserProfile.create({
        userId: user.id,
        goals,
        sleepHours,
        energyLevel,
        lifestyle,
        age: age ? parseInt(age) : null,
        harmonyStack: stack,
        quizCompleted: true
      });
    }

    console.log(`Harmony Stack for user ${user.id}: ${stack.map(s => s.productName).join(', ')}`);

    return Response.json({
      stack,
      personalizedMessage,
      matchCount: stack.length,
      goalsMatched: goals
    });

  } catch (error) {
    console.error('getHarmonyStackRecommendations error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});