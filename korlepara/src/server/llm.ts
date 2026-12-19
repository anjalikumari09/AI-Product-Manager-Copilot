import {
  AnalyticsMetric,
  FeaturePriority,
  FeatureRequestItem,
  FeedbackCategory,
  FeedbackItem,
  FeedbackTheme,
  PRDDocument,
  RoadmapItem,
  Sentiment,
} from '../src/types';
import { detectCategory, detectSentiment, detectTheme } from '../src/utils/feedbackParser';

const DEFAULT_MODEL = 'gemini-2.5-flash';

export function getLlmInfo() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  return {
    provider: 'Google Gemini',
    model,
    mode: apiKey ? ('live' as const) : ('demo' as const),
  };
}

async function callGemini(prompt: string, maxTokens = 700): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: maxTokens,
        },
      }),
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function classifyFeedbackWithAi(
  items: FeedbackItem[]
): Promise<{ items: FeedbackItem[]; isDemo: boolean }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || items.length === 0) {
    return {
      isDemo: true,
      items: items.map((item) => ({
        ...item,
        category: item.category || detectCategory(item.text),
        sentiment: item.sentiment || detectSentiment(item.text),
        theme: item.theme || detectTheme(item.text),
      })),
    };
  }

  const prompt = `Classify each customer feedback entry.
Return ONLY a valid JSON array where each element has:
- "category": "Feature Request" | "Bug" | "Usability" | "Performance" | "Pricing" | "Integration"
- "sentiment": "Positive" | "Negative" | "Neutral"
- "theme": "Integrations" | "Performance" | "UI/UX" | "Onboarding" | "Pricing" | "AI Features"

Entries:
${items.map((i, idx) => `${idx}: ${i.text}`).join('\n')}`;

  const raw = await callGemini(prompt);
  if (!raw) {
    return { isDemo: true, items };
  }

  try {
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned) as Array<{
      category?: FeedbackCategory;
      sentiment?: Sentiment;
      theme?: FeedbackTheme;
    }>;

    return {
      isDemo: false,
      items: items.map((item, idx) => ({
        ...item,
        category: parsed[idx]?.category || item.category,
        sentiment: parsed[idx]?.sentiment || item.sentiment,
        theme: parsed[idx]?.theme || item.theme,
      })),
    };
  } catch {
    return { isDemo: true, items };
  }
}

export async function prioritizeFeaturesWithAi(
  features: FeatureRequestItem[],
  feedback: FeedbackItem[]
): Promise<{ items: FeatureRequestItem[]; isDemo: boolean }> {
  const prompt = `You are a Senior Product Manager. Prioritize these aggregated feature requests based on request count and customer feedback.
Return ONLY a valid JSON array matching the input order with keys:
- "priority": "High" | "Medium" | "Low"
- "estimatedImpact": short phrase explaining expected impact
- "priorityReasoning": concise 1-sentence justification

Features:
${features
  .map((f, idx) => `${idx}: ${f.title} (${f.requestCount} requests, theme: ${f.theme}) — ${f.description}`)
  .join('\n')}

Negative feedback context:
${feedback
  .filter((f) => f.sentiment === 'Negative')
  .slice(0, 6)
  .map((f) => `- [${f.theme}] ${f.text}`)
  .join('\n')}`;

  const raw = await callGemini(prompt);
  if (raw) {
    try {
      const cleaned = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned) as Array<{
        priority?: FeaturePriority;
        estimatedImpact?: string;
        priorityReasoning?: string;
      }>;

      return {
        isDemo: false,
        items: features.map((feat, idx) => ({
          ...feat,
          priority: parsed[idx]?.priority || feat.priority,
          estimatedImpact: parsed[idx]?.estimatedImpact || feat.estimatedImpact,
          priorityReasoning: parsed[idx]?.priorityReasoning || feat.priorityReasoning,
        })),
      };
    } catch {
      // Fallback below
    }
  }

  // Transparent rule-based demo prioritization fallback
  const negativeThemes = new Set(
    feedback.filter((f) => f.sentiment === 'Negative').map((f) => f.theme)
  );

  return {
    isDemo: true,
    items: features.map((feat) => {
      const hasPain = negativeThemes.has(feat.theme);
      let priority: FeaturePriority = 'Low';
      let estimatedImpact = 'Moderate — Useful quality-of-life improvement';
      let priorityReasoning = `Demo rule: ${feat.requestCount} customer request(s) in ${feat.theme}.`;

      if (feat.requestCount >= 8 || (hasPain && feat.requestCount >= 5)) {
        priority = 'High';
        estimatedImpact = 'High — Addresses high demand and active user friction';
        priorityReasoning = `Demo rule: ${feat.requestCount} requests${
          hasPain ? ' combined with negative customer sentiment' : ''
        } in ${feat.theme}.`;
      } else if (feat.requestCount >= 5 || hasPain) {
        priority = 'Medium';
        estimatedImpact = 'Medium — Improves retention for active teams';
      }

      return { ...feat, priority, estimatedImpact, priorityReasoning };
    }),
  };
}

export async function generatePrdWithAi(
  feature: FeatureRequestItem,
  relatedFeedback: FeedbackItem[]
): Promise<{ prd: PRDDocument; isDemo: boolean }> {
  const quotes = relatedFeedback
    .slice(0, 4)
    .map((f) => `- ${f.customer}: "${f.text}"`)
    .join('\n');

  const prompt = `Generate a clean, structured PRD and user stories for the feature below.
Return ONLY valid JSON with keys:
- "problemStatement": string
- "proposedSolution": string
- "objectives": string[] (2-3 items)
- "userStories": string[] (2-3 "As a..., I want..., so that..." items)
- "acceptanceCriteria": string[] (2-3 testable criteria)

Feature: ${feature.title}
Description: ${feature.description}
Priority: ${feature.priority}
Customer Quotes:
${quotes || 'No specific quotes attached.'}`;

  const raw = await callGemini(prompt, 900);
  if (raw) {
    try {
      const cleaned = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned) as Partial<PRDDocument>;

      return {
        isDemo: false,
        prd: {
          id: `prd-${Date.now()}`,
          featureId: feature.id,
          title: feature.title,
          problemStatement: parsed.problemStatement || feature.description,
          proposedSolution:
            parsed.proposedSolution || `Deliver ${feature.title} with clear UX and validation.`,
          objectives: parsed.objectives?.length
            ? parsed.objectives
            : [`Resolve ${feature.theme} requests (${feature.requestCount} customer asks)`],
          userStories: parsed.userStories?.length
            ? parsed.userStories
            : [`As a Product Manager, I want ${feature.title} so that team workflows are faster.`],
          acceptanceCriteria: parsed.acceptanceCriteria?.length
            ? parsed.acceptanceCriteria
            : ['Feature works end-to-end with clear loading, success, and error states.'],
          updatedAt: new Date().toISOString().slice(0, 10),
        },
      };
    } catch {
      // Fall through to clearly labeled demo PRD
    }
  }

  return {
    isDemo: true,
    prd: {
      id: `prd-${Date.now()}`,
      featureId: feature.id,
      title: feature.title,
      problemStatement: `[Demo Mode] Customers reported ${feature.requestCount} requests around ${feature.theme}: ${feature.description}`,
      proposedSolution: `Implement ${feature.title} with a simple, intuitive interface integrated directly into the Product Copilot workflow.`,
      objectives: [
        `Address ${feature.requestCount} aggregated customer requests in ${feature.theme}.`,
        'Reduce manual friction and improve weekly user engagement.',
      ],
      userStories: [
        `As a Product Manager, I want ${feature.title} so I can act on customer feedback faster.`,
        `As a team lead, I want clear status visibility when using ${feature.title}.`,
      ],
      acceptanceCriteria: [
        `User can access and complete the ${feature.title} workflow in under 3 steps.`,
        'Form inputs validate properly and display loading, success, and error states.',
        'All changes persist reliably in the workspace database.',
      ],
      updatedAt: new Date().toISOString().slice(0, 10),
    },
  };
}

export async function generateAssistantReply(
  question: string,
  context: {
    feedback: FeedbackItem[];
    features: FeatureRequestItem[];
    roadmap: RoadmapItem[];
    analytics: AnalyticsMetric[];
  }
): Promise<{ reply: string; isDemo: boolean }> {
  const { feedback, features, roadmap, analytics } = context;

  const prompt = `You are Product Copilot Assistant.
Answer ONLY using the real workspace data provided below. If the data does not contain the answer, state clearly that the workspace does not have that data yet — never fabricate metrics or quotes.

Workspace Data:
- Total feedback: ${feedback.length}
- Feedback items:
${feedback
  .slice(0, 12)
  .map((f) => `  * [${f.sentiment} | ${f.category} | ${f.theme}] ${f.customer}: "${f.text}"`)
  .join('\n')}
- Aggregated Feature Requests (${features.length}):
${features
  .map((fr) => `  * [${fr.priority}] ${fr.title} (${fr.requestCount} requests) — ${fr.priorityReasoning}`)
  .join('\n')}
- Roadmap (${roadmap.length}):
${roadmap
  .map((r) => `  * [${r.stage} | ${r.status}] ${r.title} (${r.timeline})`)
  .join('\n')}
- Analytics (${analytics.length} periods):
${analytics
  .slice(-3)
  .map((a) => `  * ${a.period}: ${a.activeUsers} active users, ${a.engagementRate}% engagement`)
  .join('\n')}

Question: ${question}`;

  const geminiReply = await callGemini(prompt, 550);
  if (geminiReply) {
    return { reply: geminiReply, isDemo: false };
  }

  // Clearly labeled Demo Mode grounded in real DB data
  if (feedback.length === 0 && features.length === 0) {
    return {
      isDemo: true,
      reply:
        '[Demo Mode] There is currently no feedback or feature request data in your workspace. Add feedback first so I can answer based on real records.',
    };
  }

  const q = question.toLowerCase().trim();
  const negative = feedback.filter((f) => f.sentiment === 'Negative');
  const positive = feedback.filter((f) => f.sentiment === 'Positive');
  const highPriority = features.filter((f) => f.priority === 'High');

  if (q === 'hi' || q === 'hello' || q === 'hey') {
    return {
      isDemo: true,
      reply:
        '[Demo Mode] Hello! Ask me about customer problems, top feature requests, high-priority items, roadmap status, or product improvements based on your database.',
    };
  }

  if (q.includes('feature') || q.includes('request') || q.includes('priorit') || q.includes('high')) {
    const top = [...features].sort((a, b) => b.requestCount - a.requestCount).slice(0, 3);
    return {
      isDemo: true,
      reply: `[Demo Mode] Most requested features from your database:\n${top
        .map((f) => `• ${f.title} (${f.requestCount} requests • Priority: ${f.priority})`)
        .join('\n')}`,
    };
  }

  if (q.includes('pain') || q.includes('problem') || q.includes('negative') || q.includes('bug')) {
    if (negative.length === 0) {
      return {
        isDemo: true,
        reply: '[Demo Mode] No negative feedback records are currently stored in the database.',
      };
    }
    return {
      isDemo: true,
      reply: `[Demo Mode] Customer problems found (${negative.length} negative items):\n${negative
        .slice(0, 3)
        .map((i) => `• [${i.theme}] ${i.customer}: "${i.text}"`)
        .join('\n')}`,
    };
  }

  if (q.includes('improv') || q.includes('suggest') || q.includes('recommend')) {
    return {
      isDemo: true,
      reply: `[Demo Mode] Suggested improvements grounded in current high-priority items:\n${highPriority
        .map((h) => `• Prioritize "${h.title}" — ${h.priorityReasoning}`)
        .join('\n')}`,
    };
  }

  if (q.includes('roadmap') || q.includes('timeline') || q.includes('now')) {
    return {
      isDemo: true,
      reply: `[Demo Mode] Current Roadmap (${roadmap.length} items):\n${roadmap
        .map((r) => `• [${r.stage} • ${r.status}] ${r.title} (${r.timeline})`)
        .join('\n')}`,
    };
  }

  if (q.includes('analytic') || q.includes('user') || q.includes('engagement')) {
    const latest = analytics[analytics.length - 1];
    if (!latest) {
      return { isDemo: true, reply: '[Demo Mode] No analytics data is currently available.' };
    }
    return {
      isDemo: true,
      reply: `[Demo Mode] Latest analytics (${latest.period}): ${latest.activeUsers} active users, ${latest.engagementRate}% engagement, ${latest.sessions} sessions.`,
    };
  }

  return {
    isDemo: true,
    reply: `[Demo Mode] Workspace overview from database:\n• ${feedback.length} feedback items (${positive.length} Positive, ${negative.length} Negative)\n• ${features.length} aggregated feature requests (${highPriority.length} High priority)\n• ${roadmap.length} roadmap initiatives`,
  };
}
