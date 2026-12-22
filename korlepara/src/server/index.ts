import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import {
  FeaturePriority,
  FeatureRequestItem,
  FeedbackCategory,
  FeedbackItem,
  FeedbackTheme,
  FeedbackType,
  PRDDocument,
  ReportSummary,
  RoadmapItem,
  RoadmapStage,
  RoadmapStatus,
  Sentiment,
} from '../src/types';
import { parseAnalyticsCsv, parseFeedbackContent } from '../src/utils/feedbackParser';
import {
  deleteFeedbackItem,
  deleteRoadmapItem,
  getAllAnalytics,
  getAllChatMessages,
  getAllFeatureRequests,
  getAllFeedback,
  getAllPrds,
  getAllReports,
  getAllRoadmap,
  getWorkspace,
  initDatabase,
  insertChatMessage,
  insertFeedbackItems,
  insertReport,
  insertRoadmapItem,
  loginUser,
  registerUser,
  resetChatMessages,
  saveFeatureRequests,
  updateFeedbackClassification,
  updateFeaturePriority,
  updateRoadmapItem,
  updateUserProfile,
  updateWorkspace,
  upsertAnalyticsMetrics,
  upsertPrd,
} from './db';
import {
  classifyFeedbackWithAi,
  generateAssistantReply,
  generatePrdWithAi,
  getLlmInfo,
  prioritizeFeaturesWithAi,
} from './llm';

const PORT = Number(process.env.PORT || 5000);
const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: 'SQLite (sql.js)',
    llm: getLlmInfo(),
  });
});

/* ==================== Module 1: Auth & Workspace ==================== */

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email?.trim() || !password || password.length < 4) {
    res.status(400).json({ error: 'Valid email and password (4+ chars) are required.' });
    return;
  }

  const user = loginUser(email, password);
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  res.json({ user, workspace: getWorkspace() });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
  };

  if (!name?.trim() || !email?.includes('@') || !password || password.length < 4) {
    res.status(400).json({ error: 'Name, valid email, and password (4+ chars) are required.' });
    return;
  }

  const result = registerUser(name, email, password, role);
  if (result.error || !result.user) {
    res.status(409).json({ error: result.error || 'Could not create account.' });
    return;
  }

  res.status(201).json({ user: result.user, workspace: getWorkspace() });
});

app.patch('/api/user/:id', (req, res) => {
  const { id } = req.params;
  const { name, role } = req.body as { name?: string; role?: string };
  if (!name?.trim()) {
    res.status(400).json({ error: 'Name is required.' });
    return;
  }
  const user = updateUserProfile(id, name, role || 'Product Manager');
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({ user });
});

app.get('/api/workspace', (_req, res) => {
  res.json({ workspace: getWorkspace() });
});

app.patch('/api/workspace', (req, res) => {
  const { name, description } = req.body as { name?: string; description?: string };
  if (!name?.trim()) {
    res.status(400).json({ error: 'Workspace name is required.' });
    return;
  }
  const workspace = updateWorkspace(name, description || '');
  res.json({ workspace });
});

/* ==================== Module 2 & 4: Feedback & Classification ==================== */

app.get('/api/feedback', (_req, res) => {
  res.json({ items: getAllFeedback() });
});

app.post('/api/feedback', async (req, res) => {
  try {
    const body = req.body as {
      customer?: string;
      source?: string;
      type?: FeedbackType;
      text?: string;
    };

    if (!body.customer?.trim() || !body.text?.trim()) {
      res.status(400).json({ error: 'Customer name and feedback text are required.' });
      return;
    }

    const draft: FeedbackItem = {
      id: `fb-${Date.now()}`,
      customer: body.customer.trim(),
      source: body.source?.trim() || (body.type === 'Support Ticket' ? 'Support Desk' : 'Manual Entry'),
      type: body.type || 'Customer Feedback',
      category: 'Feature Request',
      sentiment: 'Neutral',
      theme: 'UI/UX',
      text: body.text.trim(),
      date: new Date().toISOString().slice(0, 10),
    };

    const { items: classified, isDemo } = await classifyFeedbackWithAi([draft]);
    const inserted = insertFeedbackItems(classified);

    if (inserted.length === 0) {
      res.status(409).json({ error: 'Duplicate feedback already exists.' });
      return;
    }

    res.status(201).json({ item: inserted[0], isDemo });
  } catch {
    res.status(500).json({ error: 'Failed to save feedback.' });
  }
});

app.post('/api/feedback/upload', async (req, res) => {
  try {
    const body = req.body as {
      items?: FeedbackItem[];
      content?: string;
      fileType?: 'csv' | 'json' | 'txt';
      type?: FeedbackType;
    };

    let parsedItems: FeedbackItem[] = [];
    if (Array.isArray(body.items) && body.items.length > 0) {
      parsedItems = body.items;
    } else if (body.content && body.fileType) {
      parsedItems = parseFeedbackContent(body.content, body.fileType, body.type);
    }

    if (parsedItems.length === 0) {
      res.status(400).json({ error: 'No valid feedback items found.' });
      return;
    }

    const { items: classified, isDemo } = await classifyFeedbackWithAi(parsedItems);
    const inserted = insertFeedbackItems(classified);
    res.status(201).json({
      items: inserted,
      skippedDuplicates: classified.length - inserted.length,
      isDemo,
    });
  } catch {
    res.status(400).json({ error: 'Failed to parse uploaded feedback.' });
  }
});

app.patch('/api/feedback/:id', (req, res) => {
  const { id } = req.params;
  const { category, sentiment, theme } = req.body as {
    category?: FeedbackCategory;
    sentiment?: Sentiment;
    theme?: FeedbackTheme;
  };
  if (!category || !sentiment || !theme) {
    res.status(400).json({ error: 'Category, sentiment, and theme are required.' });
    return;
  }
  updateFeedbackClassification(id, { category, sentiment, theme });
  res.json({ ok: true });
});

app.delete('/api/feedback/:id', (req, res) => {
  deleteFeedbackItem(req.params.id);
  res.json({ ok: true });
});

/* ==================== Module 3: Product Analytics ==================== */

app.get('/api/analytics', (_req, res) => {
  res.json({ metrics: getAllAnalytics() });
});

app.post('/api/analytics/upload', (req, res) => {
  const { csv } = req.body as { csv?: string };
  if (!csv?.trim()) {
    res.status(400).json({ error: 'CSV content is required.' });
    return;
  }
  const parsed = parseAnalyticsCsv(csv);
  if (parsed.length === 0) {
    res.status(400).json({ error: 'Could not find valid analytics rows (period, activeUsers, engagementRate, sessions).' });
    return;
  }
  const metrics = upsertAnalyticsMetrics(parsed);
  res.status(201).json({ metrics, importedCount: parsed.length });
});

/* ==================== Module 5 & 6: Feature Aggregation & Prioritization ==================== */

app.get('/api/features', (_req, res) => {
  res.json({ items: getAllFeatureRequests() });
});

app.post('/api/features/aggregate', async (_req, res) => {
  const feedback = getAllFeedback();
  const requests = feedback.filter(
    (f) => f.category === 'Feature Request' || f.category === 'Integration' || f.category === 'Performance'
  );

  const byTheme = new Map<FeedbackTheme, FeedbackItem[]>();
  requests.forEach((item) => {
    const list = byTheme.get(item.theme) || [];
    list.push(item);
    byTheme.set(item.theme, list);
  });

  const aggregated: FeatureRequestItem[] = Array.from(byTheme.entries()).map(([theme, list]) => ({
    id: `fr-${theme.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    title: `${theme} Workflow Enhancements`,
    description: list[0]?.text || `Aggregated customer requests related to ${theme}.`,
    theme,
    requestCount: list.length,
    priority: list.length >= 3 ? 'High' : 'Medium',
    estimatedImpact: list.length >= 3 ? 'High — Multiple customer requests' : 'Medium',
    priorityReasoning: `Grouped from ${list.length} matching feedback items in ${theme}.`,
  }));

  if (aggregated.length === 0) {
    res.json({ items: getAllFeatureRequests(), isDemo: true });
    return;
  }

  const { items: prioritized, isDemo } = await prioritizeFeaturesWithAi(aggregated, feedback);
  const saved = saveFeatureRequests(prioritized);
  res.json({ items: saved, isDemo });
});

app.post('/api/features/prioritize', async (_req, res) => {
  const existing = getAllFeatureRequests();
  const feedback = getAllFeedback();
  const { items: prioritized, isDemo } = await prioritizeFeaturesWithAi(existing, feedback);
  const saved = saveFeatureRequests(prioritized);
  res.json({ items: saved, isDemo });
});

app.patch('/api/features/:id', (req, res) => {
  const { id } = req.params;
  const { priority, estimatedImpact, priorityReasoning } = req.body as {
    priority?: FeaturePriority;
    estimatedImpact?: string;
    priorityReasoning?: string;
  };
  if (!priority) {
    res.status(400).json({ error: 'Priority is required.' });
    return;
  }
  updateFeaturePriority(id, priority, estimatedImpact || '', priorityReasoning || '');
  res.json({ ok: true });
});

/* ==================== Module 7: PRD & User Stories ==================== */

app.get('/api/prds', (_req, res) => {
  res.json({ items: getAllPrds() });
});

app.post('/api/prds/generate', async (req, res) => {
  const { featureId } = req.body as { featureId?: string };
  const features = getAllFeatureRequests();
  const feature = features.find((f) => f.id === featureId) || features[0];
  if (!feature) {
    res.status(400).json({ error: 'Select or create a feature request first.' });
    return;
  }

  const related = getAllFeedback().filter((f) => f.theme === feature.theme);
  const { prd, isDemo } = await generatePrdWithAi(feature, related);
  const saved = upsertPrd(prd);
  res.status(201).json({ prd: saved, isDemo });
});

app.put('/api/prds/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body as Partial<PRDDocument>;
  if (!body.title?.trim() || !body.problemStatement?.trim()) {
    res.status(400).json({ error: 'Title and problem statement are required.' });
    return;
  }

  const updated: PRDDocument = {
    id,
    featureId: body.featureId ?? null,
    title: body.title.trim(),
    problemStatement: body.problemStatement.trim(),
    proposedSolution: body.proposedSolution?.trim() || '',
    objectives: body.objectives || [],
    userStories: body.userStories || [],
    acceptanceCriteria: body.acceptanceCriteria || [],
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  const saved = upsertPrd(updated);
  res.json({ prd: saved });
});

/* ==================== Module 8: Roadmap ==================== */

app.get('/api/roadmap', (_req, res) => {
  res.json({ items: getAllRoadmap() });
});

app.post('/api/roadmap', (req, res) => {
  const body = req.body as Partial<RoadmapItem>;
  if (!body.title?.trim()) {
    res.status(400).json({ error: 'Roadmap feature title is required.' });
    return;
  }

  const newItem: RoadmapItem = {
    id: body.id || `rm-${Date.now()}`,
    featureId: body.featureId ?? null,
    title: body.title.trim(),
    description: body.description?.trim() || 'Planned product feature.',
    stage: body.stage || 'Next',
    status: body.status || 'Planned',
    priority: body.priority || 'Medium',
    timeline: body.timeline?.trim() || 'Q1 2027',
    theme: body.theme || 'Integrations',
  };

  insertRoadmapItem(newItem);
  res.status(201).json({ item: newItem });
});

app.patch('/api/roadmap/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body as {
    stage?: RoadmapStage;
    status?: RoadmapStatus;
    timeline?: string;
  };
  updateRoadmapItem(id, body);
  res.json({ ok: true });
});

app.delete('/api/roadmap/:id', (req, res) => {
  deleteRoadmapItem(req.params.id);
  res.json({ ok: true });
});

/* ==================== Module 9: AI Assistant ==================== */

app.get('/api/chat', (_req, res) => {
  res.json({ messages: getAllChatMessages() });
});

app.post('/api/chat', async (req, res) => {
  const { question } = req.body as { question?: string };
  const trimmed = question?.trim();
  if (!trimmed) {
    res.status(400).json({ error: 'Question is required.' });
    return;
  }

  const nowTime = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const userMsg = {
    id: `u-${Date.now()}`,
    sender: 'user' as const,
    text: trimmed,
    timestamp: nowTime,
  };
  insertChatMessage(userMsg);

  const { reply, isDemo } = await generateAssistantReply(trimmed, {
    feedback: getAllFeedback(),
    features: getAllFeatureRequests(),
    roadmap: getAllRoadmap(),
    analytics: getAllAnalytics(),
  });

  const aiMsg = {
    id: `a-${Date.now() + 1}`,
    sender: 'assistant' as const,
    text: reply,
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    isDemo,
  };
  insertChatMessage(aiMsg);

  res.status(201).json({ userMessage: userMsg, assistantMessage: aiMsg });
});

app.delete('/api/chat', (_req, res) => {
  res.json({ messages: resetChatMessages() });
});

/* ==================== Module 10: Reports ==================== */

app.get('/api/reports', (_req, res) => {
  res.json({ items: getAllReports() });
});

app.post('/api/reports/generate', (_req, res) => {
  const feedback = getAllFeedback();
  const features = getAllFeatureRequests();
  const roadmap = getAllRoadmap();

  const positive = feedback.filter((f) => f.sentiment === 'Positive').length;
  const highPriority = features.filter((f) => f.priority === 'High').length;

  const report: ReportSummary = {
    id: `rep-${Date.now()}`,
    title: `Insights Report (${new Date().toLocaleDateString()})`,
    period: new Date().toISOString().slice(0, 10),
    summary: `Workspace snapshot across ${feedback.length} feedback items (${positive} Positive), ${features.length} aggregated feature requests (${highPriority} High priority), and ${roadmap.length} roadmap items.`,
    highlights: [
      `${positive} of ${feedback.length} customer feedback items are Positive.`,
      `${highPriority} High-priority features ready for delivery.`,
      `${roadmap.filter((r) => r.stage === 'Now').length} features currently scheduled in Now.`,
    ],
    createdAt: new Date().toISOString().slice(0, 10),
  };

  insertReport(report);
  res.status(201).json({ report });
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      const llm = getLlmInfo();
      console.log(`Product Copilot API running on http://localhost:${PORT}`);
      console.log(`SQLite DB: server/data/pm_copilot.db`);
      console.log(`LLM: ${llm.provider} (${llm.model}) — mode: ${llm.mode}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start Product Copilot API:', err);
    process.exit(1);
  });
