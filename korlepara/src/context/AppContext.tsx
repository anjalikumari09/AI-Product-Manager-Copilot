import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ANALYTICS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_FEATURES,
  INITIAL_FEEDBACK,
  INITIAL_PRDS,
  INITIAL_REPORTS,
  INITIAL_ROADMAP,
  INITIAL_WORKSPACE,
} from '../data/sampleData';
import {
  AnalyticsMetric,
  ChatMessage,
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
  User,
  Workspace,
} from '../types';
import { parseAnalyticsCsv } from '../utils/feedbackParser';

export interface BackendStatus {
  connected: boolean;
  llmMode: 'live' | 'demo';
  llmModel: string;
}

interface AppContextValue {
  user: User | null;
  workspace: Workspace;
  backendStatus: BackendStatus;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  loginUser: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerUser: (
    name: string,
    email: string,
    password: string,
    role: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (name: string, role: string) => Promise<void>;
  updateWorkspaceInfo: (name: string, description: string) => Promise<void>;

  feedback: FeedbackItem[];
  addManualFeedback: (entry: {
    customer: string;
    source: string;
    type: FeedbackType;
    text: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  uploadFeedbackBatch: (
    items: FeedbackItem[]
  ) => Promise<{ ok: boolean; added: number; skipped: number; error?: string }>;
  correctFeedbackClassification: (
    id: string,
    updates: { category: FeedbackCategory; sentiment: Sentiment; theme: FeedbackTheme }
  ) => Promise<void>;
  removeFeedback: (id: string) => Promise<void>;

  analytics: AnalyticsMetric[];
  uploadAnalyticsCsv: (
    csv: string
  ) => Promise<{ ok: boolean; count: number; error?: string }>;

  features: FeatureRequestItem[];
  aggregateFeaturesFromFeedback: () => Promise<{ isDemo: boolean }>;
  runAiPrioritization: () => Promise<{ isDemo: boolean }>;
  updateFeaturePriorityManual: (
    id: string,
    priority: FeaturePriority,
    estimatedImpact: string,
    priorityReasoning: string
  ) => Promise<void>;

  prds: PRDDocument[];
  generatePrdForFeature: (featureId: string) => Promise<{ prd: PRDDocument; isDemo: boolean }>;
  savePrdEdits: (prd: PRDDocument) => Promise<PRDDocument>;

  roadmap: RoadmapItem[];
  addRoadmapItem: (item: Omit<RoadmapItem, 'id'>) => Promise<void>;
  updateRoadmapEntry: (
    id: string,
    updates: { stage?: RoadmapStage; status?: RoadmapStatus; timeline?: string }
  ) => Promise<void>;
  removeRoadmapEntry: (id: string) => Promise<void>;

  chatMessages: ChatMessage[];
  sendAssistantQuestion: (question: string) => Promise<void>;
  resetAssistantChat: () => Promise<void>;

  reports: ReportSummary[];
  generateReportSnapshot: () => Promise<ReportSummary>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace>(INITIAL_WORKSPACE);
  const [globalSearch, setGlobalSearch] = useState('');
  const [backendStatus, setBackendStatus] = useState<BackendStatus>({
    connected: false,
    llmMode: 'demo',
    llmModel: 'gemini-2.5-flash',
  });

  const [feedback, setFeedback] = useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [analytics, setAnalytics] = useState<AnalyticsMetric[]>(INITIAL_ANALYTICS);
  const [features, setFeatures] = useState<FeatureRequestItem[]>(INITIAL_FEATURES);
  const [prds, setPrds] = useState<PRDDocument[]>(INITIAL_PRDS);
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>(INITIAL_ROADMAP);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [reports, setReports] = useState<ReportSummary[]>(INITIAL_REPORTS);

  useEffect(() => {
    let active = true;
    async function loadWorkspaceData() {
      try {
        const healthRes = await fetch('/api/health');
        if (!healthRes.ok) return;
        const health = (await healthRes.json()) as {
          llm?: { mode?: 'live' | 'demo'; model?: string };
        };

        const [wsRes, fbRes, anRes, frRes, prdRes, rmRes, chatRes, repRes] =
          await Promise.all([
            fetch('/api/workspace'),
            fetch('/api/feedback'),
            fetch('/api/analytics'),
            fetch('/api/features'),
            fetch('/api/prds'),
            fetch('/api/roadmap'),
            fetch('/api/chat'),
            fetch('/api/reports'),
          ]);

        if (!active) return;

        if (wsRes.ok) setWorkspace(((await wsRes.json()) as { workspace: Workspace }).workspace);
        if (fbRes.ok) setFeedback(((await fbRes.json()) as { items: FeedbackItem[] }).items);
        if (anRes.ok)
          setAnalytics(((await anRes.json()) as { metrics: AnalyticsMetric[] }).metrics);
        if (frRes.ok)
          setFeatures(((await frRes.json()) as { items: FeatureRequestItem[] }).items);
        if (prdRes.ok) setPrds(((await prdRes.json()) as { items: PRDDocument[] }).items);
        if (rmRes.ok) setRoadmap(((await rmRes.json()) as { items: RoadmapItem[] }).items);
        if (chatRes.ok)
          setChatMessages(((await chatRes.json()) as { messages: ChatMessage[] }).messages);
        if (repRes.ok)
          setReports(((await repRes.json()) as { items: ReportSummary[] }).items);

        setBackendStatus({
          connected: true,
          llmMode: health.llm?.mode === 'live' ? 'live' : 'demo',
          llmModel: health.llm?.model || 'gemini-2.5-flash',
        });
      } catch {
        // Offline demo fallback
      }
    }
    void loadWorkspaceData();
    return () => {
      active = false;
    };
  }, []);

  const loginUser = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: User; workspace: Workspace };
        setUser(data.user);
        setWorkspace(data.workspace);
        return { ok: true };
      }
      if (res.status === 400 || res.status === 401) {
        const err = (await res.json()) as { error?: string };
        return { ok: false, error: err.error || 'Invalid credentials.' };
      }
    } catch {
      // Offline demo login
    }

    setUser({
      id: 'user-1',
      name: 'Alex Morgan',
      email: email.trim(),
      role: 'Product Manager',
      initials: 'AM',
    });
    return { ok: true };
  };

  const registerUser = async (
    name: string,
    email: string,
    password: string,
    role: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: User; workspace: Workspace };
        setUser(data.user);
        setWorkspace(data.workspace);
        return { ok: true };
      }
      const err = (await res.json()) as { error?: string };
      return { ok: false, error: err.error || 'Registration failed.' };
    } catch {
      const initials =
        name
          .trim()
          .split(' ')
          .filter(Boolean)
          .map((p) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase() || 'PM';
      setUser({ id: `u-${Date.now()}`, name: name.trim(), email: email.trim(), role, initials });
      return { ok: true };
    }
  };

  const logout = () => setUser(null);

  const updateProfile = async (name: string, role: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/user/${encodeURIComponent(user.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: User };
        setUser(data.user);
        return;
      }
    } catch {
      // Fallback
    }
    const initials =
      name
        .trim()
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'PM';
    setUser({ ...user, name: name.trim(), role: role.trim(), initials });
  };

  const updateWorkspaceInfo = async (name: string, description: string) => {
    try {
      const res = await fetch('/api/workspace', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      if (res.ok) {
        const data = (await res.json()) as { workspace: Workspace };
        setWorkspace(data.workspace);
        return;
      }
    } catch {
      // Fallback
    }
    setWorkspace((prev) => ({ ...prev, name: name.trim(), description: description.trim() }));
  };

  const addManualFeedback = async (entry: {
    customer: string;
    source: string;
    type: FeedbackType;
    text: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      if (res.ok) {
        const data = (await res.json()) as { item: FeedbackItem };
        setFeedback((prev) => [data.item, ...prev]);
        return { ok: true };
      }
      const err = (await res.json()) as { error?: string };
      return { ok: false, error: err.error || 'Could not add feedback.' };
    } catch {
      const item: FeedbackItem = {
        id: `fb-${Date.now()}`,
        customer: entry.customer.trim(),
        source: entry.source.trim() || 'Manual Entry',
        type: entry.type,
        category: entry.type === 'Support Ticket' ? 'Bug' : 'Feature Request',
        sentiment: 'Neutral',
        theme: 'UI/UX',
        text: entry.text.trim(),
        date: new Date().toISOString().slice(0, 10),
      };
      setFeedback((prev) => [item, ...prev]);
      return { ok: true };
    }
  };

  const uploadFeedbackBatch = async (
    items: FeedbackItem[]
  ): Promise<{ ok: boolean; added: number; skipped: number; error?: string }> => {
    try {
      const res = await fetch('/api/feedback/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          items: FeedbackItem[];
          skippedDuplicates: number;
        };
        setFeedback((prev) => [...data.items, ...prev]);
        return {
          ok: true,
          added: data.items.length,
          skipped: data.skippedDuplicates || 0,
        };
      }
      const err = (await res.json()) as { error?: string };
      return { ok: false, added: 0, skipped: 0, error: err.error || 'Upload failed.' };
    } catch {
      setFeedback((prev) => [...items, ...prev]);
      return { ok: true, added: items.length, skipped: 0 };
    }
  };

  const correctFeedbackClassification = async (
    id: string,
    updates: { category: FeedbackCategory; sentiment: Sentiment; theme: FeedbackTheme }
  ) => {
    setFeedback((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    try {
      await fetch(`/api/feedback/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
    } catch {
      // Updated locally
    }
  };

  const removeFeedback = async (id: string) => {
    setFeedback((prev) => prev.filter((f) => f.id !== id));
    try {
      await fetch(`/api/feedback/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // Removed locally
    }
  };

  const uploadAnalyticsCsv = async (
    csv: string
  ): Promise<{ ok: boolean; count: number; error?: string }> => {
    try {
      const res = await fetch('/api/analytics/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          metrics: AnalyticsMetric[];
          importedCount: number;
        };
        setAnalytics(data.metrics);
        return { ok: true, count: data.importedCount };
      }
      const err = (await res.json()) as { error?: string };
      return { ok: false, count: 0, error: err.error || 'Invalid CSV.' };
    } catch {
      const parsed = parseAnalyticsCsv(csv);
      if (parsed.length === 0) {
        return { ok: false, count: 0, error: 'No valid rows found.' };
      }
      setAnalytics((prev) => [...prev, ...parsed]);
      return { ok: true, count: parsed.length };
    }
  };

  const aggregateFeaturesFromFeedback = async (): Promise<{ isDemo: boolean }> => {
    try {
      const res = await fetch('/api/features/aggregate', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { items: FeatureRequestItem[]; isDemo: boolean };
        setFeatures(data.items);
        return { isDemo: data.isDemo };
      }
    } catch {
      // Local fallback
    }
    return { isDemo: true };
  };

  const runAiPrioritization = async (): Promise<{ isDemo: boolean }> => {
    try {
      const res = await fetch('/api/features/prioritize', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { items: FeatureRequestItem[]; isDemo: boolean };
        setFeatures(data.items);
        return { isDemo: data.isDemo };
      }
    } catch {
      // Local fallback
    }
    return { isDemo: true };
  };

  const updateFeaturePriorityManual = async (
    id: string,
    priority: FeaturePriority,
    estimatedImpact: string,
    priorityReasoning: string
  ) => {
    setFeatures((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, priority, estimatedImpact, priorityReasoning } : f
      )
    );
    try {
      await fetch(`/api/features/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority, estimatedImpact, priorityReasoning }),
      });
    } catch {
      // Local update done
    }
  };

  const generatePrdForFeature = async (
    featureId: string
  ): Promise<{ prd: PRDDocument; isDemo: boolean }> => {
    try {
      const res = await fetch('/api/prds/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureId }),
      });
      if (res.ok) {
        const data = (await res.json()) as { prd: PRDDocument; isDemo: boolean };
        setPrds((prev) => [data.prd, ...prev]);
        return data;
      }
    } catch {
      // Local fallback
    }

    const feat = features.find((f) => f.id === featureId) || features[0];
    const demoPrd: PRDDocument = {
      id: `prd-${Date.now()}`,
      featureId: feat?.id || null,
      title: feat?.title || 'New Feature PRD',
      problemStatement: feat?.description || 'Address customer friction.',
      proposedSolution: `Deliver ${feat?.title || 'solution'} cleanly.`,
      objectives: ['Improve customer workflow speed'],
      userStories: [`As a PM, I want ${feat?.title || 'this feature'} so work is faster.`],
      acceptanceCriteria: ['Works end-to-end with validation and persistence.'],
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setPrds((prev) => [demoPrd, ...prev]);
    return { prd: demoPrd, isDemo: true };
  };

  const savePrdEdits = async (prd: PRDDocument): Promise<PRDDocument> => {
    const updated = { ...prd, updatedAt: new Date().toISOString().slice(0, 10) };
    try {
      const res = await fetch(`/api/prds/${encodeURIComponent(prd.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        const data = (await res.json()) as { prd: PRDDocument };
        setPrds((prev) => prev.map((p) => (p.id === data.prd.id ? data.prd : p)));
        return data.prd;
      }
    } catch {
      // Local fallback
    }
    setPrds((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    return updated;
  };

  const addRoadmapItem = async (item: Omit<RoadmapItem, 'id'>) => {
    const payload: RoadmapItem = { ...item, id: `rm-${Date.now()}` };
    try {
      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as { item: RoadmapItem };
        setRoadmap((prev) => [data.item, ...prev]);
        return;
      }
    } catch {
      // Fallback
    }
    setRoadmap((prev) => [payload, ...prev]);
  };

  const updateRoadmapEntry = async (
    id: string,
    updates: { stage?: RoadmapStage; status?: RoadmapStatus; timeline?: string }
  ) => {
    setRoadmap((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
    try {
      await fetch(`/api/roadmap/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
    } catch {
      // Local update done
    }
  };

  const removeRoadmapEntry = async (id: string) => {
    setRoadmap((prev) => prev.filter((r) => r.id !== id));
    try {
      await fetch(`/api/roadmap/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // Local delete done
    }
  };

  const sendAssistantQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });
      if (res.ok) {
        const data = (await res.json()) as { assistantMessage: ChatMessage };
        setChatMessages((prev) => [...prev, data.assistantMessage]);
        return;
      }
    } catch {
      // Fallback
    }

    const aiMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: `[Demo Mode] Based on ${feedback.length} feedback items and ${features.length} feature requests, top priority is "${
        features[0]?.title || 'Core Integrations'
      }".`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDemo: true,
    };
    setChatMessages((prev) => [...prev, aiMsg]);
  };

  const resetAssistantChat = async () => {
    try {
      const res = await fetch('/api/chat', { method: 'DELETE' });
      if (res.ok) {
        const data = (await res.json()) as { messages: ChatMessage[] };
        setChatMessages(data.messages);
        return;
      }
    } catch {
      // Fallback
    }
    setChatMessages(INITIAL_CHAT_MESSAGES);
  };

  const generateReportSnapshot = async (): Promise<ReportSummary> => {
    try {
      const res = await fetch('/api/reports/generate', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { report: ReportSummary };
        setReports((prev) => [data.report, ...prev]);
        return data.report;
      }
    } catch {
      // Fallback
    }

    const fresh: ReportSummary = {
      id: `rep-${Date.now()}`,
      title: `Insights Report (${new Date().toLocaleDateString()})`,
      period: new Date().toISOString().slice(0, 10),
      summary: `${feedback.length} feedback items, ${features.length} feature requests, and ${roadmap.length} roadmap items.`,
      highlights: [`${feedback.filter((f) => f.sentiment === 'Positive').length} Positive signals`],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setReports((prev) => [fresh, ...prev]);
    return fresh;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        workspace,
        backendStatus,
        globalSearch,
        setGlobalSearch,
        loginUser,
        registerUser,
        logout,
        updateProfile,
        updateWorkspaceInfo,
        feedback,
        addManualFeedback,
        uploadFeedbackBatch,
        correctFeedbackClassification,
        removeFeedback,
        analytics,
        uploadAnalyticsCsv,
        features,
        aggregateFeaturesFromFeedback,
        runAiPrioritization,
        updateFeaturePriorityManual,
        prds,
        generatePrdForFeature,
        savePrdEdits,
        roadmap,
        addRoadmapItem,
        updateRoadmapEntry,
        removeRoadmapEntry,
        chatMessages,
        sendAssistantQuestion,
        resetAssistantChat,
        reports,
        generateReportSnapshot,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
