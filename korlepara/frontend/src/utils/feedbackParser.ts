import {
  AnalyticsMetric,
  FeedbackCategory,
  FeedbackItem,
  FeedbackTheme,
  FeedbackType,
  Sentiment,
} from '../types';

export function detectSentiment(text: string): Sentiment {
  const lower = text.toLowerCase();
  const positiveWords = [
    'love',
    'great',
    'fast',
    'clean',
    'easy',
    'awesome',
    'saves',
    'instant',
    'helpful',
  ];
  const negativeWords = [
    'slow',
    'bug',
    'broken',
    'steep',
    'expensive',
    'missing',
    'error',
    'issue',
    'freeze',
    'awkward',
    'high',
  ];

  let score = 0;
  positiveWords.forEach((w) => {
    if (lower.includes(w)) score += 1;
  });
  negativeWords.forEach((w) => {
    if (lower.includes(w)) score -= 1;
  });

  if (score > 0) return 'Positive';
  if (score < 0) return 'Negative';
  return 'Neutral';
}

export function detectTheme(text: string): FeedbackTheme {
  const lower = text.toLowerCase();
  if (lower.includes('jira') || lower.includes('slack') || lower.includes('sync') || lower.includes('linear')) {
    return 'Integrations';
  }
  if (lower.includes('slow') || lower.includes('fast') || lower.includes('load') || lower.includes('5mb')) {
    return 'Performance';
  }
  if (lower.includes('price') || lower.includes('pricing') || lower.includes('tier') || lower.includes('seat')) {
    return 'Pricing';
  }
  if (lower.includes('onboard') || lower.includes('setup')) {
    return 'Onboarding';
  }
  if (lower.includes('ai') || lower.includes('prd') || lower.includes('summary') || lower.includes('group')) {
    return 'AI Features';
  }
  return 'UI/UX';
}

export function detectCategory(text: string): FeedbackCategory {
  const lower = text.toLowerCase();
  if (lower.includes('bug') || lower.includes('crash') || lower.includes('error') || lower.includes('awkward')) {
    return 'Bug';
  }
  if (lower.includes('slow') || lower.includes('seconds') || lower.includes('timeout')) {
    return 'Performance';
  }
  if (lower.includes('jira') || lower.includes('slack') || lower.includes('sync')) {
    return 'Integration';
  }
  if (lower.includes('price') || lower.includes('pricing') || lower.includes('tier')) {
    return 'Pricing';
  }
  if (lower.includes('clean') || lower.includes('layout') || lower.includes('onboard')) {
    return 'Usability';
  }
  return 'Feature Request';
}

function makeItem(
  text: string,
  source: string,
  customer: string,
  type: FeedbackType,
  index: number
): FeedbackItem {
  const cleaned = text.trim();
  return {
    id: `fb-${Date.now()}-${index}`,
    customer,
    source,
    type,
    category: detectCategory(cleaned),
    sentiment: detectSentiment(cleaned),
    theme: detectTheme(cleaned),
    text: cleaned,
    date: new Date().toISOString().slice(0, 10),
  };
}

export function parseFeedbackContent(
  content: string,
  fileType: 'csv' | 'json' | 'txt' | 'pdf',
  defaultType: FeedbackType = 'Customer Feedback'
): FeedbackItem[] {
  const trimmed = content.trim();
  if (!trimmed) return [];

  if (fileType === 'json') {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    return list
      .map((entry, idx) => {
        if (typeof entry === 'string') {
          return makeItem(entry, 'JSON Upload', `User #${idx + 1}`, defaultType, idx);
        }
        const text = entry.text || entry.feedback || entry.comment || JSON.stringify(entry);
        const customer = entry.customer || entry.author || `User #${idx + 1}`;
        return makeItem(String(text), 'JSON Upload', String(customer), defaultType, idx);
      })
      .filter((item) => item.text.length > 0);
  }

  if (fileType === 'csv') {
    const lines = trimmed
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return [];
    const first = lines[0].toLowerCase();
    const start = first.includes('feedback') || first.includes('text') ? 1 : 0;

    return lines.slice(start).map((line, idx) => {
      const parts = line.split(',').map((p) => p.replace(/^"|"$/g, '').trim());
      if (parts.length >= 2) {
        return makeItem(
          parts.slice(1).join(', '),
          'CSV Upload',
          parts[0] || `Row #${idx + 1}`,
          defaultType,
          idx
        );
      }
      return makeItem(parts[0], 'CSV Upload', `Row #${idx + 1}`, defaultType, idx);
    });
  }

  if (fileType === 'pdf') {
    return trimmed
      .split(/\r?\n/)
      .map((l) => l.replace(/^[\u2022\-*]\s*/, '').replace(/^\d+[.)]\s*/, '').trim())
      .filter((l) => l.length > 2)
      .map((line, idx) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 1 && colonIdx <= 35) {
          const possibleCustomer = line.slice(0, colonIdx).trim();
          const rest = line.slice(colonIdx + 1).trim();
          if (possibleCustomer.split(/\s+/).length <= 4 && rest.length > 2) {
            return makeItem(rest, 'PDF Upload', possibleCustomer, defaultType, idx);
          }
        }
        return makeItem(line, 'PDF Upload', `PDF Note #${idx + 1}`, defaultType, idx);
      });
  }

  return trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line, idx) => makeItem(line, 'TXT Upload', `Note #${idx + 1}`, defaultType, idx));
}

export function parseAnalyticsCsv(csvContent: string): AnalyticsMetric[] {
  const lines = csvContent
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const firstLower = lines[0].toLowerCase();
  const start = firstLower.includes('period') || firstLower.includes('active') ? 1 : 0;

  return lines
    .slice(start)
    .map((line, idx) => {
      const parts = line.split(',').map((p) => p.replace(/^"|"$/g, '').trim());
      const period = parts[0] || `Period ${idx + 1}`;
      const activeUsers = Math.max(Number(parts[1]) || 0, 0);
      const engagementRate = Math.min(Math.max(Number(parts[2]) || 0, 0), 100);
      const sessions = Math.max(Number(parts[3]) || activeUsers * 3, 0);

      return {
        id: `an-${Date.now()}-${idx}`,
        period,
        activeUsers,
        engagementRate,
        sessions,
        source: 'CSV Upload',
      };
    })
    .filter((m) => m.period.length > 0 && m.activeUsers > 0);
}
