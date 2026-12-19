export type Sentiment = 'Positive' | 'Negative' | 'Neutral';

export type FeedbackType = 'Customer Feedback' | 'Support Ticket';

export type FeedbackCategory =
  | 'Feature Request'
  | 'Bug'
  | 'Usability'
  | 'Performance'
  | 'Pricing'
  | 'Integration';

export type FeedbackTheme =
  | 'Integrations'
  | 'Performance'
  | 'UI/UX'
  | 'Onboarding'
  | 'Pricing'
  | 'AI Features';

export type FeaturePriority = 'High' | 'Medium' | 'Low';

export type RoadmapStage = 'Now' | 'Next' | 'Later';

export type RoadmapStatus = 'Planned' | 'In Progress' | 'Completed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
}

export interface FeedbackItem {
  id: string;
  customer: string;
  source: string;
  type: FeedbackType;
  category: FeedbackCategory;
  sentiment: Sentiment;
  theme: FeedbackTheme;
  text: string;
  date: string;
}

export interface AnalyticsMetric {
  id: string;
  period: string;
  activeUsers: number;
  engagementRate: number; // percentage 0-100
  sessions: number;
  source: string;
}

export interface FeatureRequestItem {
  id: string;
  title: string;
  description: string;
  theme: FeedbackTheme;
  requestCount: number;
  priority: FeaturePriority;
  estimatedImpact: string;
  priorityReasoning: string;
}

export interface PRDDocument {
  id: string;
  featureId: string | null;
  title: string;
  problemStatement: string;
  proposedSolution: string;
  objectives: string[];
  userStories: string[];
  acceptanceCriteria: string[];
  updatedAt: string;
}

export interface RoadmapItem {
  id: string;
  featureId: string | null;
  title: string;
  description: string;
  stage: RoadmapStage;
  status: RoadmapStatus;
  priority: FeaturePriority;
  timeline: string;
  theme: FeedbackTheme;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isDemo?: boolean;
}

export interface ReportSummary {
  id: string;
  title: string;
  period: string;
  summary: string;
  highlights: string[];
  createdAt: string;
}
