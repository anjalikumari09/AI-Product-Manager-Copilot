import fs from 'node:fs';
import path from 'node:path';
import initSqlJs, { Database } from 'sql.js';
import {
  INITIAL_ANALYTICS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_FEATURES,
  INITIAL_FEEDBACK,
  INITIAL_PRDS,
  INITIAL_REPORTS,
  INITIAL_ROADMAP,
  INITIAL_WORKSPACE,
} from '../src/data/sampleData';
import {
  AnalyticsMetric,
  ChatMessage,
  FeaturePriority,
  FeatureRequestItem,
  FeedbackCategory,
  FeedbackItem,
  FeedbackTheme,
  PRDDocument,
  ReportSummary,
  RoadmapItem,
  RoadmapStage,
  RoadmapStatus,
  Sentiment,
  User,
  Workspace,
} from '../src/types';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'pm_copilot.db');

let db: Database | null = null;

function persist(): void {
  if (!db) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function queryAll<T>(sql: string, params: unknown[] = []): T[] {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

function scalarCount(table: string): number {
  const rows = queryAll<{ count: number }>(`SELECT COUNT(*) AS count FROM ${table}`);
  return Number(rows[0]?.count ?? 0);
}

function ensureColumn(table: string, column: string, definition: string): void {
  const cols = queryAll<{ name: string }>(`PRAGMA table_info(${table})`);
  if (!cols.some((c) => c.name === column)) {
    db?.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function initDatabase(): Promise<void> {
  if (db) return;

  const SQL = await initSqlJs({
    locateFile: (file: string) =>
      path.resolve(process.cwd(), 'node_modules', 'sql.js', 'dist', file),
  });

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS workspaces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      initials TEXT NOT NULL,
      workspace_id TEXT NOT NULL DEFAULT 'ws-1'
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      customer TEXT NOT NULL,
      source TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'Customer Feedback',
      category TEXT NOT NULL DEFAULT 'Feature Request',
      sentiment TEXT NOT NULL,
      theme TEXT NOT NULL,
      text TEXT NOT NULL,
      date TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS analytics_metrics (
      id TEXT PRIMARY KEY,
      period TEXT UNIQUE NOT NULL,
      active_users INTEGER NOT NULL,
      engagement_rate INTEGER NOT NULL,
      sessions INTEGER NOT NULL,
      source TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS feature_requests (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      theme TEXT NOT NULL,
      request_count INTEGER NOT NULL DEFAULT 1,
      priority TEXT NOT NULL DEFAULT 'Medium',
      estimated_impact TEXT NOT NULL DEFAULT '',
      priority_reasoning TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS prds (
      id TEXT PRIMARY KEY,
      feature_id TEXT,
      title TEXT NOT NULL,
      problem_statement TEXT NOT NULL,
      proposed_solution TEXT NOT NULL,
      objectives_json TEXT NOT NULL,
      user_stories_json TEXT NOT NULL,
      acceptance_criteria_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS roadmap (
      id TEXT PRIMARY KEY,
      feature_id TEXT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      stage TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Planned',
      priority TEXT NOT NULL,
      timeline TEXT NOT NULL DEFAULT 'Q1 2027',
      theme TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      period TEXT NOT NULL,
      summary TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      sender TEXT NOT NULL,
      text TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Safe migrations for existing database files
  ensureColumn('users', 'workspace_id', "TEXT NOT NULL DEFAULT 'ws-1'");
  ensureColumn('feedback', 'type', "TEXT NOT NULL DEFAULT 'Customer Feedback'");
  ensureColumn('feedback', 'category', "TEXT NOT NULL DEFAULT 'Feature Request'");
  ensureColumn('roadmap', 'feature_id', 'TEXT');
  ensureColumn('roadmap', 'status', "TEXT NOT NULL DEFAULT 'Planned'");
  ensureColumn('roadmap', 'timeline', "TEXT NOT NULL DEFAULT 'Q1 2027'");
  ensureColumn('reports', 'created_at', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('chat_messages', 'is_demo', 'INTEGER NOT NULL DEFAULT 0');

  seedIfEmpty();
  persist();
}

function seedIfEmpty(): void {
  if (!db) return;

  if (scalarCount('workspaces') === 0) {
    db.run(`INSERT INTO workspaces (id, name, description) VALUES (?, ?, ?)`, [
      INITIAL_WORKSPACE.id,
      INITIAL_WORKSPACE.name,
      INITIAL_WORKSPACE.description,
    ]);
  }

  if (scalarCount('users') === 0) {
    db.run(
      `INSERT INTO users (id, name, email, password, role, initials, workspace_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        'user-1',
        'Alex Morgan',
        'alex.morgan@pmcopilot.ai',
        'demo1234',
        'Product Manager',
        'AM',
        'ws-1',
      ]
    );
  }

  if (scalarCount('feedback') === 0) {
    INITIAL_FEEDBACK.forEach((item, index) => {
      db?.run(
        `INSERT INTO feedback (id, customer, source, type, category, sentiment, theme, text, date, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.customer,
          item.source,
          item.type,
          item.category,
          item.sentiment,
          item.theme,
          item.text,
          item.date,
          INITIAL_FEEDBACK.length - index,
        ]
      );
    });
  }

  if (scalarCount('analytics_metrics') === 0) {
    INITIAL_ANALYTICS.forEach((item, index) => {
      db?.run(
        `INSERT INTO analytics_metrics (id, period, active_users, engagement_rate, sessions, source, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.period,
          item.activeUsers,
          item.engagementRate,
          item.sessions,
          item.source,
          index + 1,
        ]
      );
    });
  }

  if (scalarCount('feature_requests') === 0) {
    INITIAL_FEATURES.forEach((item, index) => {
      db?.run(
        `INSERT INTO feature_requests (id, title, description, theme, request_count, priority, estimated_impact, priority_reasoning, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.title,
          item.description,
          item.theme,
          item.requestCount,
          item.priority,
          item.estimatedImpact,
          item.priorityReasoning,
          INITIAL_FEATURES.length - index,
        ]
      );
    });
  }

  if (scalarCount('prds') === 0) {
    INITIAL_PRDS.forEach((item, index) => {
      db?.run(
        `INSERT INTO prds (id, feature_id, title, problem_statement, proposed_solution, objectives_json, user_stories_json, acceptance_criteria_json, updated_at, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.featureId,
          item.title,
          item.problemStatement,
          item.proposedSolution,
          JSON.stringify(item.objectives),
          JSON.stringify(item.userStories),
          JSON.stringify(item.acceptanceCriteria),
          item.updatedAt,
          INITIAL_PRDS.length - index,
        ]
      );
    });
  }

  if (scalarCount('roadmap') === 0) {
    INITIAL_ROADMAP.forEach((item, index) => {
      db?.run(
        `INSERT INTO roadmap (id, feature_id, title, description, stage, status, priority, timeline, theme, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.featureId,
          item.title,
          item.description,
          item.stage,
          item.status,
          item.priority,
          item.timeline,
          item.theme,
          INITIAL_ROADMAP.length - index,
        ]
      );
    });
  }

  if (scalarCount('reports') === 0) {
    INITIAL_REPORTS.forEach((item, index) => {
      db?.run(
        `INSERT INTO reports (id, title, period, summary, highlights_json, created_at, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.title,
          item.period,
          item.summary,
          JSON.stringify(item.highlights),
          item.createdAt,
          INITIAL_REPORTS.length - index,
        ]
      );
    });
  }

  if (scalarCount('chat_messages') === 0) {
    INITIAL_CHAT_MESSAGES.forEach((msg, index) => {
      db?.run(
        `INSERT INTO chat_messages (id, sender, text, timestamp, is_demo, sort_order) VALUES (?, ?, ?, ?, ?, ?)`,
        [msg.id, msg.sender, msg.text, msg.timestamp, 0, index + 1]
      );
    });
  }
}

/* ==================== Auth & Workspace ==================== */

export function loginUser(email: string, password: string): User | null {
  if (!db) throw new Error('Database not initialized');
  const cleanEmail = email.trim().toLowerCase();
  const rows = queryAll<User & { password: string }>(
    `SELECT id, name, email, password, role, initials FROM users WHERE LOWER(email) = ?`,
    [cleanEmail]
  );
  if (rows.length === 0 || rows[0].password !== password) {
    return null;
  }
  return {
    id: rows[0].id,
    name: rows[0].name,
    email: rows[0].email,
    role: rows[0].role,
    initials: rows[0].initials,
  };
}

export function registerUser(
  name: string,
  email: string,
  password: string,
  role = 'Product Manager'
): { user?: User; error?: string } {
  if (!db) throw new Error('Database not initialized');
  const cleanEmail = email.trim().toLowerCase();
  const existing = queryAll<{ id: string }>(
    `SELECT id FROM users WHERE LOWER(email) = ?`,
    [cleanEmail]
  );
  if (existing.length > 0) {
    return { error: 'An account with this email already exists.' };
  }

  const cleanName = name.trim() || 'Product Manager';
  const initials =
    cleanName
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'PM';

  const user: User = {
    id: `user-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    role: role.trim() || 'Product Manager',
    initials,
  };

  db.run(
    `INSERT INTO users (id, name, email, password, role, initials, workspace_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [user.id, user.name, user.email, password, user.role, user.initials, 'ws-1']
  );
  persist();
  return { user };
}

export function updateUserProfile(id: string, name: string, role: string): User | null {
  if (!db) return null;
  const cleanName = name.trim();
  const initials =
    cleanName
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'PM';

  db.run(`UPDATE users SET name = ?, role = ?, initials = ? WHERE id = ?`, [
    cleanName,
    role.trim(),
    initials,
    id,
  ]);
  persist();
  const rows = queryAll<User>(
    `SELECT id, name, email, role, initials FROM users WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

export function getWorkspace(): Workspace {
  const rows = queryAll<Workspace>(`SELECT id, name, description FROM workspaces LIMIT 1`);
  return rows[0] || INITIAL_WORKSPACE;
}

export function updateWorkspace(name: string, description: string): Workspace {
  if (!db) return INITIAL_WORKSPACE;
  db.run(`UPDATE workspaces SET name = ?, description = ? WHERE id = 'ws-1'`, [
    name.trim() || INITIAL_WORKSPACE.name,
    description.trim(),
  ]);
  persist();
  return getWorkspace();
}

/* ==================== Feedback ==================== */

function normalizeSentiment(val: string): Sentiment {
  const lower = val.toLowerCase();
  if (lower === 'positive') return 'Positive';
  if (lower === 'negative') return 'Negative';
  return 'Neutral';
}

export function getAllFeedback(): FeedbackItem[] {
  const rows = queryAll<FeedbackItem>(
    `SELECT id, customer, source, type, category, sentiment, theme, text, date FROM feedback ORDER BY sort_order DESC`
  );
  return rows.map((r) => ({ ...r, sentiment: normalizeSentiment(r.sentiment) }));
}

export function insertFeedbackItems(items: FeedbackItem[]): FeedbackItem[] {
  if (!db || items.length === 0) return [];
  const existingTexts = new Set(
    queryAll<{ text: string }>(`SELECT text FROM feedback`).map((r) =>
      r.text.trim().toLowerCase()
    )
  );

  const inserted: FeedbackItem[] = [];
  const baseOrder = Date.now();

  items.forEach((item, idx) => {
    const key = item.text.trim().toLowerCase();
    if (!key || existingTexts.has(key)) return; // Avoid duplicates
    existingTexts.add(key);

    db?.run(
      `INSERT INTO feedback (id, customer, source, type, category, sentiment, theme, text, date, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.customer,
        item.source,
        item.type,
        item.category,
        normalizeSentiment(item.sentiment),
        item.theme,
        item.text.trim(),
        item.date,
        baseOrder + (items.length - idx),
      ]
    );
    inserted.push(item);
  });

  persist();
  return inserted;
}

export function updateFeedbackClassification(
  id: string,
  updates: { category: FeedbackCategory; sentiment: Sentiment; theme: FeedbackTheme }
): boolean {
  if (!db) return false;
  db.run(`UPDATE feedback SET category = ?, sentiment = ?, theme = ? WHERE id = ?`, [
    updates.category,
    updates.sentiment,
    updates.theme,
    id,
  ]);
  persist();
  return true;
}

export function deleteFeedbackItem(id: string): boolean {
  if (!db) return false;
  db.run(`DELETE FROM feedback WHERE id = ?`, [id]);
  persist();
  return true;
}

/* ==================== Product Analytics ==================== */

export function getAllAnalytics(): AnalyticsMetric[] {
  return queryAll<AnalyticsMetric>(
    `SELECT id, period, active_users AS activeUsers, engagement_rate AS engagementRate, sessions, source FROM analytics_metrics ORDER BY sort_order ASC`
  );
}

export function upsertAnalyticsMetrics(metrics: AnalyticsMetric[]): AnalyticsMetric[] {
  if (!db || metrics.length === 0) return getAllAnalytics();
  const base = scalarCount('analytics_metrics') + 1;
  metrics.forEach((m, idx) => {
    db?.run(
      `INSERT INTO analytics_metrics (id, period, active_users, engagement_rate, sessions, source, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(period) DO UPDATE SET
         active_users = excluded.active_users,
         engagement_rate = excluded.engagement_rate,
         sessions = excluded.sessions,
         source = excluded.source`,
      [m.id, m.period, m.activeUsers, m.engagementRate, m.sessions, m.source, base + idx]
    );
  });
  persist();
  return getAllAnalytics();
}

/* ==================== Feature Requests & Prioritization ==================== */

export function getAllFeatureRequests(): FeatureRequestItem[] {
  return queryAll<FeatureRequestItem>(
    `SELECT id, title, description, theme, request_count AS requestCount, priority, estimated_impact AS estimatedImpact, priority_reasoning AS priorityReasoning FROM feature_requests ORDER BY sort_order DESC`
  );
}

export function saveFeatureRequests(items: FeatureRequestItem[]): FeatureRequestItem[] {
  if (!db) return [];
  const existingTitles = new Set(
    queryAll<{ title: string }>(`SELECT title FROM feature_requests`).map((r) =>
      r.title.trim().toLowerCase()
    )
  );
  const baseOrder = Date.now();

  items.forEach((item, idx) => {
    const key = item.title.trim().toLowerCase();
    if (existingTitles.has(key)) {
      db?.run(
        `UPDATE feature_requests SET request_count = ?, description = ?, theme = ?, priority = ?, estimated_impact = ?, priority_reasoning = ? WHERE LOWER(title) = ?`,
        [
          item.requestCount,
          item.description,
          item.theme,
          item.priority,
          item.estimatedImpact,
          item.priorityReasoning,
          key,
        ]
      );
    } else {
      existingTitles.add(key);
      db?.run(
        `INSERT INTO feature_requests (id, title, description, theme, request_count, priority, estimated_impact, priority_reasoning, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.title,
          item.description,
          item.theme,
          item.requestCount,
          item.priority,
          item.estimatedImpact,
          item.priorityReasoning,
          baseOrder + (items.length - idx),
        ]
      );
    }
  });
  persist();
  return getAllFeatureRequests();
}

export function updateFeaturePriority(
  id: string,
  priority: FeaturePriority,
  estimatedImpact: string,
  priorityReasoning: string
): void {
  if (!db) return;
  db.run(
    `UPDATE feature_requests SET priority = ?, estimated_impact = ?, priority_reasoning = ? WHERE id = ?`,
    [priority, estimatedImpact, priorityReasoning, id]
  );
  persist();
}

/* ==================== PRDs ==================== */

export function getAllPrds(): PRDDocument[] {
  const rows = queryAll<{
    id: string;
    feature_id: string | null;
    title: string;
    problem_statement: string;
    proposed_solution: string;
    objectives_json: string;
    user_stories_json: string;
    acceptance_criteria_json: string;
    updated_at: string;
  }>(
    `SELECT id, feature_id, title, problem_statement, proposed_solution, objectives_json, user_stories_json, acceptance_criteria_json, updated_at FROM prds ORDER BY sort_order DESC`
  );

  return rows.map((r) => ({
    id: r.id,
    featureId: r.feature_id,
    title: r.title,
    problemStatement: r.problem_statement,
    proposedSolution: r.proposed_solution,
    objectives: JSON.parse(r.objectives_json) as string[],
    userStories: JSON.parse(r.user_stories_json) as string[],
    acceptanceCriteria: JSON.parse(r.acceptance_criteria_json) as string[],
    updatedAt: r.updated_at,
  }));
}

export function upsertPrd(prd: PRDDocument): PRDDocument {
  if (!db) return prd;
  const existing = queryAll<{ id: string }>(`SELECT id FROM prds WHERE id = ?`, [prd.id]);
  if (existing.length > 0) {
    db.run(
      `UPDATE prds SET title = ?, problem_statement = ?, proposed_solution = ?, objectives_json = ?, user_stories_json = ?, acceptance_criteria_json = ?, updated_at = ? WHERE id = ?`,
      [
        prd.title,
        prd.problemStatement,
        prd.proposedSolution,
        JSON.stringify(prd.objectives),
        JSON.stringify(prd.userStories),
        JSON.stringify(prd.acceptanceCriteria),
        prd.updatedAt,
        prd.id,
      ]
    );
  } else {
    db.run(
      `INSERT INTO prds (id, feature_id, title, problem_statement, proposed_solution, objectives_json, user_stories_json, acceptance_criteria_json, updated_at, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        prd.id,
        prd.featureId,
        prd.title,
        prd.problemStatement,
        prd.proposedSolution,
        JSON.stringify(prd.objectives),
        JSON.stringify(prd.userStories),
        JSON.stringify(prd.acceptanceCriteria),
        prd.updatedAt,
        Date.now(),
      ]
    );
  }
  persist();
  return prd;
}

/* ==================== Roadmap ==================== */

function normalizePriority(val: string): FeaturePriority {
  if (val === 'P0' || val === 'High') return 'High';
  if (val === 'P2' || val === 'Low') return 'Low';
  return 'Medium';
}

function normalizeStage(val: string): RoadmapStage {
  if (val === 'Now' || val === 'Next') return val;
  return 'Later';
}

function normalizeStatus(val: string): RoadmapStatus {
  if (val === 'In Progress' || val === 'Completed') return val;
  return 'Planned';
}

export function getAllRoadmap(): RoadmapItem[] {
  const rows = queryAll<RoadmapItem>(
    `SELECT id, feature_id AS featureId, title, description, stage, status, priority, timeline, theme FROM roadmap ORDER BY sort_order DESC`
  );
  return rows.map((r) => ({
    ...r,
    stage: normalizeStage(r.stage),
    status: normalizeStatus(r.status),
    priority: normalizePriority(r.priority),
  }));
}

export function insertRoadmapItem(item: RoadmapItem): void {
  if (!db) return;
  db.run(
    `INSERT INTO roadmap (id, feature_id, title, description, stage, status, priority, timeline, theme, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.featureId,
      item.title,
      item.description,
      item.stage,
      item.status,
      item.priority,
      item.timeline,
      item.theme,
      Date.now(),
    ]
  );
  persist();
}

export function updateRoadmapItem(
  id: string,
  updates: { stage?: RoadmapStage; status?: RoadmapStatus; timeline?: string }
): void {
  if (!db) return;
  if (updates.stage) {
    db.run(`UPDATE roadmap SET stage = ? WHERE id = ?`, [updates.stage, id]);
  }
  if (updates.status) {
    db.run(`UPDATE roadmap SET status = ? WHERE id = ?`, [updates.status, id]);
  }
  if (updates.timeline !== undefined) {
    db.run(`UPDATE roadmap SET timeline = ? WHERE id = ?`, [updates.timeline, id]);
  }
  persist();
}

export function deleteRoadmapItem(id: string): void {
  if (!db) return;
  db.run(`DELETE FROM roadmap WHERE id = ?`, [id]);
  persist();
}

/* ==================== Reports & Chat ==================== */

export function getAllReports(): ReportSummary[] {
  const rows = queryAll<{
    id: string;
    title: string;
    period: string;
    summary: string;
    highlights_json: string;
    created_at: string;
  }>(
    `SELECT id, title, period, summary, highlights_json, created_at FROM reports ORDER BY sort_order DESC`
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    period: r.period,
    summary: r.summary,
    highlights: JSON.parse(r.highlights_json) as string[],
    createdAt: r.created_at || r.period,
  }));
}

export function insertReport(report: ReportSummary): void {
  if (!db) return;
  db.run(
    `INSERT INTO reports (id, title, period, summary, highlights_json, created_at, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      report.id,
      report.title,
      report.period,
      report.summary,
      JSON.stringify(report.highlights),
      report.createdAt,
      Date.now(),
    ]
  );
  persist();
}

export function getAllChatMessages(): ChatMessage[] {
  const rows = queryAll<{
    id: string;
    sender: 'user' | 'assistant';
    text: string;
    timestamp: string;
    is_demo: number;
  }>(
    `SELECT id, sender, text, timestamp, is_demo FROM chat_messages ORDER BY sort_order ASC`
  );
  return rows.map((r) => ({
    id: r.id,
    sender: r.sender,
    text: r.text,
    timestamp: r.timestamp,
    isDemo: Boolean(r.is_demo),
  }));
}

export function insertChatMessage(msg: ChatMessage): void {
  if (!db) return;
  db.run(
    `INSERT INTO chat_messages (id, sender, text, timestamp, is_demo, sort_order) VALUES (?, ?, ?, ?, ?, ?)`,
    [msg.id, msg.sender, msg.text, msg.timestamp, msg.isDemo ? 1 : 0, Date.now()]
  );
  persist();
}

export function resetChatMessages(): ChatMessage[] {
  if (!db) return INITIAL_CHAT_MESSAGES;
  db.run(`DELETE FROM chat_messages`);
  INITIAL_CHAT_MESSAGES.forEach((msg, index) => {
    db?.run(
      `INSERT INTO chat_messages (id, sender, text, timestamp, is_demo, sort_order) VALUES (?, ?, ?, ?, ?, ?)`,
      [msg.id, msg.sender, msg.text, msg.timestamp, 0, index + 1]
    );
  });
  persist();
  return INITIAL_CHAT_MESSAGES;
}
