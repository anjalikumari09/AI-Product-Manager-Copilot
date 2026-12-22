import {
  AnalyticsMetric,
  ChatMessage,
  FeatureRequestItem,
  FeedbackItem,
  PRDDocument,
  ReportSummary,
  RoadmapItem,
  Workspace,
} from '../types';

export const INITIAL_WORKSPACE: Workspace = {
  id: 'ws-1',
  name: 'Product Copilot HQ',
  description: 'Core B2B SaaS Product Workspace',
};

export const INITIAL_FEEDBACK: FeedbackItem[] = [
  {
    id: 'fb-1',
    customer: 'Acme Corp',
    source: 'Intercom',
    type: 'Customer Feedback',
    category: 'Feature Request',
    sentiment: 'Positive',
    theme: 'Integrations',
    text: 'The weekly AI summary saves our PM team 4 hours, and one-click Jira export would make handoff effortless.',
    date: '2026-12-07',
  },
  {
    id: 'fb-2',
    customer: 'Priya Nair',
    source: 'Zendesk',
    type: 'Support Ticket',
    category: 'Performance',
    sentiment: 'Negative',
    theme: 'Performance',
    text: 'Uploading CSV files larger than 5MB takes over 12 seconds and shows no progress bar.',
    date: '2026-12-06',
  },
  {
    id: 'fb-3',
    customer: 'BrightFlow SaaS',
    source: 'G2 Review',
    type: 'Customer Feedback',
    category: 'Usability',
    sentiment: 'Positive',
    theme: 'Onboarding',
    text: 'Very clean workspace layout. Onboarding our 12 product managers took under 15 minutes.',
    date: '2026-12-05',
  },
  {
    id: 'fb-4',
    customer: 'Marcus Chen',
    source: 'Zendesk',
    type: 'Support Ticket',
    category: 'Integration',
    sentiment: 'Neutral',
    theme: 'Integrations',
    text: 'We need a Slack alert integration to post weekly sentiment changes into #product-pulse.',
    date: '2026-12-04',
  },
  {
    id: 'fb-5',
    customer: 'Northstar FinTech',
    source: 'Support Email',
    type: 'Support Ticket',
    category: 'Pricing',
    sentiment: 'Negative',
    theme: 'Pricing',
    text: 'The starter tier per-seat pricing feels too high for 3-person early-stage teams.',
    date: '2026-12-03',
  },
  {
    id: 'fb-6',
    customer: 'Elena Rostova',
    source: 'User Interview',
    type: 'Customer Feedback',
    category: 'Feature Request',
    sentiment: 'Positive',
    theme: 'AI Features',
    text: 'Having AI group similar customer requests before PRD drafting saves hours every sprint.',
    date: '2026-12-02',
  },
  {
    id: 'fb-7',
    customer: 'Vertex Cloud',
    source: 'Intercom',
    type: 'Customer Feedback',
    category: 'Feature Request',
    sentiment: 'Neutral',
    theme: 'Integrations',
    text: 'Please add Jira and Linear sync so prioritized roadmap features stay updated automatically.',
    date: '2026-11-30',
  },
  {
    id: 'fb-8',
    customer: 'CloudPeak Labs',
    source: 'Zendesk',
    type: 'Support Ticket',
    category: 'Bug',
    sentiment: 'Negative',
    theme: 'UI/UX',
    text: 'Filter tags wrap awkwardly on mobile screens when viewing the feedback table.',
    date: '2026-11-28',
  },
];

export const INITIAL_ANALYTICS: AnalyticsMetric[] = [
  { id: 'an-1', period: 'Jul 2026', activeUsers: 1120, engagementRate: 58, sessions: 4210, source: 'Sample Data' },
  { id: 'an-2', period: 'Aug 2026', activeUsers: 1290, engagementRate: 61, sessions: 4890, source: 'Sample Data' },
  { id: 'an-3', period: 'Sep 2026', activeUsers: 1410, engagementRate: 64, sessions: 5340, source: 'Sample Data' },
  { id: 'an-4', period: 'Oct 2026', activeUsers: 1580, engagementRate: 66, sessions: 6120, source: 'Sample Data' },
  { id: 'an-5', period: 'Nov 2026', activeUsers: 1790, engagementRate: 70, sessions: 6950, source: 'Sample Data' },
  { id: 'an-6', period: 'Dec 2026', activeUsers: 2040, engagementRate: 74, sessions: 7840, source: 'Sample Data' },
];

export const INITIAL_FEATURES: FeatureRequestItem[] = [
  {
    id: 'fr-1',
    title: 'One-Click Jira & Linear Sync',
    description: 'Push prioritized features and linked customer quotes directly into engineering issue trackers.',
    theme: 'Integrations',
    requestCount: 14,
    priority: 'High',
    estimatedImpact: 'High — Saves 4+ hrs/week for 70% of PM teams',
    priorityReasoning: 'Requested most frequently across enterprise accounts and Intercom feedback.',
  },
  {
    id: 'fr-2',
    title: 'Chunked CSV Upload & Progress Bar',
    description: 'Stream large CSV imports cleanly with a live progress indicator and duplicate checks.',
    theme: 'Performance',
    requestCount: 9,
    priority: 'High',
    estimatedImpact: 'High — Eliminates upload timeouts for high-volume teams',
    priorityReasoning: 'Direct blocker reported in negative support tickets with high churn risk.',
  },
  {
    id: 'fr-3',
    title: 'Slack Weekly Sentiment Digest',
    description: 'Send automated weekly theme and sentiment summaries to chosen Slack channels.',
    theme: 'Integrations',
    requestCount: 7,
    priority: 'Medium',
    estimatedImpact: 'Medium — Increases weekly team visibility and retention',
    priorityReasoning: 'Strong workflow enhancer requested by mid-market product teams.',
  },
  {
    id: 'fr-4',
    title: 'Startup 3-Seat Pricing Plan',
    description: 'Introduce an entry-level tier tailored for small early-stage product teams.',
    theme: 'Pricing',
    requestCount: 4,
    priority: 'Low',
    estimatedImpact: 'Medium — Improves self-serve trial conversion',
    priorityReasoning: 'Important for top-of-funnel growth, lower urgency than core product fixes.',
  },
];

export const INITIAL_PRDS: PRDDocument[] = [
  {
    id: 'prd-1',
    featureId: 'fr-1',
    title: 'One-Click Jira & Linear Sync',
    problemStatement:
      'Product managers currently copy and paste prioritized features and customer quotes into Jira manually, causing lost context and stale tickets.',
    proposedSolution:
      'Build a lightweight OAuth integration allowing PMs to export any prioritized feature or PRD directly into a Jira Epic or Linear Issue with linked customer evidence.',
    objectives: [
      'Reduce spec handoff time from 30 minutes to under 2 minutes.',
      'Attach top 3 customer feedback quotes automatically to created tickets.',
      'Keep roadmap status synced between Product Copilot and engineering boards.',
    ],
    userStories: [
      'As a Product Manager, I want to send a prioritized feature to Jira in one click so engineering has immediate context.',
      'As an Engineering Lead, I want to read linked customer quotes inside the ticket so I understand the user problem.',
    ],
    acceptanceCriteria: [
      'Given a connected workspace, clicking "Export to Jira" creates an issue within 3 seconds.',
      'Created ticket includes Title, Problem Statement, and linked customer quote count.',
      'Error states display a clear retry message if the token expires.',
    ],
    updatedAt: '2026-12-07',
  },
];

export const INITIAL_ROADMAP: RoadmapItem[] = [
  {
    id: 'rm-1',
    featureId: 'fr-1',
    title: 'One-Click Jira & Linear Sync',
    description: 'Export prioritized features and customer quotes straight to engineering.',
    stage: 'Now',
    status: 'In Progress',
    priority: 'High',
    timeline: 'Dec 2026',
    theme: 'Integrations',
  },
  {
    id: 'rm-2',
    featureId: 'fr-2',
    title: 'Chunked CSV Upload & Progress Bar',
    description: 'Fast feedback ingestion for large CSV files with clear loading progress.',
    stage: 'Now',
    status: 'Completed',
    priority: 'High',
    timeline: 'Dec 2026',
    theme: 'Performance',
  },
  {
    id: 'rm-3',
    featureId: 'fr-3',
    title: 'Slack Weekly Sentiment Digest',
    description: 'Automated Monday summary posted to #product-pulse.',
    stage: 'Next',
    status: 'Planned',
    priority: 'Medium',
    timeline: 'Jan 2027',
    theme: 'Integrations',
  },
  {
    id: 'rm-4',
    featureId: 'fr-4',
    title: 'Startup 3-Seat Pricing Plan',
    description: 'Flexible entry-level plan for 3-person product teams.',
    stage: 'Later',
    status: 'Planned',
    priority: 'Low',
    timeline: 'Q2 2027',
    theme: 'Pricing',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'assistant',
    text: 'Hello! I am your Product Intelligence Assistant. Ask me about customer feedback, top themes, prioritized feature requests, or roadmap plans.',
    timestamp: '09:30 AM',
  },
];

export const INITIAL_REPORTS: ReportSummary[] = [
  {
    id: 'rep-1',
    title: 'Product Insights Executive Report',
    period: 'December 2026',
    summary:
      'Customer satisfaction is strong around AI workflows and onboarding, while Integrations (Jira/Slack) and large CSV upload performance account for the highest-priority feature requests.',
    highlights: [
      'Integrations is the #1 recurring theme across customer feedback.',
      '2 High-priority features identified for immediate Q4/Q1 delivery.',
      'Active users grew steadily across the 6-month analytics window.',
    ],
    createdAt: '2026-12-07',
  },
];
