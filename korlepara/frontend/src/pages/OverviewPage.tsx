import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Layers,
  ListChecks,
  MessageSquare,
  Upload,
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { SentimentDonutChart, ThemeProgressChart } from '../components/SimpleCharts';
import { StatCard } from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { FeedbackTheme } from '../types';

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { feedback, features, analytics, roadmap, backendStatus } = useApp();

  const positiveCount = feedback.filter((f) => f.sentiment === 'Positive').length;
  const neutralCount = feedback.filter((f) => f.sentiment === 'Neutral').length;
  const negativeCount = feedback.filter((f) => f.sentiment === 'Negative').length;
  const highPriorityCount = features.filter((f) => f.priority === 'High').length;
  const latestAnalytics = analytics[analytics.length - 1];

  const themes: FeedbackTheme[] = [
    'Integrations',
    'Performance',
    'UI/UX',
    'Onboarding',
    'Pricing',
    'AI Features',
  ];
  const themeCounts = themes
    .map((label) => ({
      label,
      count: feedback.filter((f) => f.theme === label).length,
      total: feedback.length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Product Overview</h2>
          <p className="page-subtitle">
            Summary of customer feedback, prioritized requests, PRDs, and active product usage.
          </p>
        </div>
        <div className="header-actions">
          <Badge variant={backendStatus.llmMode === 'live' ? 'green' : 'blue'}>
            {backendStatus.llmMode === 'live' ? 'AI Live' : 'Demo AI Mode'}
          </Badge>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/feedback')}
          >
            <Upload size={15} />
            <span>Upload Customer Feedback</span>
          </button>
        </div>
      </div>

      <div className="upload-cta-banner">
        <div className="upload-cta-left">
          <div className="upload-cta-icon">
            <Upload size={22} />
          </div>
          <div>
            <div className="upload-cta-title">Start with Customer Feedback Upload</div>
            <p className="upload-cta-desc">
              Import <strong>CSV, JSON, TXT, or PDF</strong> customer feedback files to automatically classify sentiment, extract themes, prioritize features, and generate PRDs.
            </p>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/prd')}
          >
            PRD Generator
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/feedback')}
          >
            <Upload size={15} />
            <span>Upload File Now</span>
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Feedback"
          value={feedback.length}
          note={`${positiveCount} Positive • ${negativeCount} Negative`}
          icon={<MessageSquare size={17} />}
        />
        <StatCard
          label="Feature Requests"
          value={features.length}
          note={`${highPriorityCount} High priority`}
          icon={<Layers size={17} />}
        />
        <StatCard
          label="Active Users"
          value={latestAnalytics ? latestAnalytics.activeUsers.toLocaleString() : '0'}
          note={latestAnalytics ? `${latestAnalytics.engagementRate}% engagement` : 'No data'}
          icon={<Activity size={17} />}
        />
        <StatCard
          label="Roadmap Items"
          value={roadmap.length}
          note={`${roadmap.filter((r) => r.stage === 'Now').length} in Now`}
          icon={<ListChecks size={17} />}
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Sentiment Distribution</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/feedback')}
            >
              Upload &amp; View
            </button>
          </div>
          <SentimentDonutChart
            positive={positiveCount}
            neutral={neutralCount}
            negative={negativeCount}
          />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Top Feedback Themes</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/themes')}
            >
              <span>Themes</span>
              <ArrowRight size={13} />
            </button>
          </div>
          <ThemeProgressChart items={themeCounts} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">High-Priority Feature Requests</h3>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => navigate('/prioritization')}
          >
            Open Prioritization
          </button>
        </div>

        {features.length === 0 ? (
          <div className="empty-state">No feature requests available yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Theme</th>
                  <th>Requests</th>
                  <th>Priority</th>
                </tr>
              </thead>
              <tbody>
                {features.slice(0, 4).map((feat) => (
                  <tr key={feat.id}>
                    <td>
                      <strong>{feat.title}</strong>
                    </td>
                    <td>
                      <Badge variant="gray">{feat.theme}</Badge>
                    </td>
                    <td>{feat.requestCount}</td>
                    <td>
                      <Badge
                        variant={
                          feat.priority === 'High'
                            ? 'red'
                            : feat.priority === 'Medium'
                              ? 'amber'
                              : 'gray'
                        }
                      >
                        {feat.priority}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
