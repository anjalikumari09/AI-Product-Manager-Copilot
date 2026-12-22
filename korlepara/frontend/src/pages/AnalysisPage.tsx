import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { FeaturePriority, FeatureRequestItem, FeedbackTheme } from '../types';

const THEMES: FeedbackTheme[] = [
  'Integrations',
  'Performance',
  'UI/UX',
  'Onboarding',
  'Pricing',
  'AI Features',
];

const PRIORITY_ORDER: Record<FeaturePriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export const AnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    feedback,
    features,
    aggregateFeaturesFromFeedback,
    runAiPrioritization,
    updateFeaturePriorityManual,
    addRoadmapItem,
    backendStatus,
  } = useApp();

  const [selectedTheme, setSelectedTheme] = useState<'all' | FeedbackTheme>('all');
  const [grouping, setGrouping] = useState(false);
  const [prioritizing, setPrioritizing] = useState(false);
  const [notice, setNotice] = useState('');

  const themeCards = useMemo(() => {
    return THEMES.map((theme) => {
      const items = feedback.filter((f) => f.theme === theme);
      const positive = items.filter((f) => f.sentiment === 'Positive').length;
      const negative = items.filter((f) => f.sentiment === 'Negative').length;
      const topProblem =
        items.find((f) => f.sentiment === 'Negative')?.text ||
        items[0]?.text ||
        'No feedback recorded for this theme yet.';
      return { theme, count: items.length, positive, negative, topProblem };
    }).sort((a, b) => b.count - a.count);
  }, [feedback]);

  const commonProblems = useMemo(
    () => feedback.filter((f) => f.sentiment === 'Negative'),
    [feedback]
  );

  const visibleItems =
    selectedTheme === 'all'
      ? feedback
      : feedback.filter((f) => f.theme === selectedTheme);

  const sortedFeatures = useMemo(
    () =>
      [...features].sort(
        (a, b) =>
          PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
          b.requestCount - a.requestCount
      ),
    [features]
  );

  const handleGroupFromFeedback = async () => {
    setGrouping(true);
    const { isDemo } = await aggregateFeaturesFromFeedback();
    setGrouping(false);
    setNotice(
      isDemo
        ? 'Grouped feature requests from uploaded feedback (Demo Mode).'
        : 'Grouped feature requests from uploaded feedback using Gemini AI.'
    );
    window.setTimeout(() => setNotice(''), 3500);
  };

  const handleRunAiPriority = async () => {
    setPrioritizing(true);
    const { isDemo } = await runAiPrioritization();
    setPrioritizing(false);
    setNotice(
      isDemo
        ? 'Prioritization updated using Demo Mode rules.'
        : 'Prioritization and impact analysis updated using Gemini AI.'
    );
    window.setTimeout(() => setNotice(''), 3500);
  };

  const handleAddToRoadmap = async (feat: FeatureRequestItem) => {
    await addRoadmapItem({
      featureId: feat.id,
      title: feat.title,
      description: feat.description,
      stage: feat.priority === 'High' ? 'Now' : feat.priority === 'Medium' ? 'Next' : 'Later',
      status: 'Planned',
      priority: feat.priority,
      timeline: feat.priority === 'High' ? 'Dec 2026' : 'Q1 2027',
      theme: feat.theme,
    });
    setNotice(`Added "${feat.title}" to Roadmap.`);
    window.setTimeout(() => setNotice(''), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Feedback Analysis &amp; AI Themes</h2>
          <p className="page-subtitle">
            Review recurring themes, customer pain points, and AI-prioritized feature requests.
          </p>
        </div>

        <div className="header-actions">
          <Badge variant={backendStatus.llmMode === 'live' ? 'green' : 'blue'}>
            {backendStatus.llmMode === 'live' ? 'Live Gemini AI' : 'Demo Mode'}
          </Badge>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={grouping}
            onClick={() => void handleGroupFromFeedback()}
          >
            <RefreshCw size={15} />
            <span>{grouping ? 'Grouping...' : 'Group Requests'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={prioritizing || features.length === 0}
            onClick={() => void handleRunAiPriority()}
          >
            <Sparkles size={15} />
            <span>{prioritizing ? 'Prioritizing...' : 'Run AI Prioritization'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="alert alert-info">
          <span>{notice}</span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => navigate('/roadmap')}
          >
            View Roadmap
          </button>
        </div>
      )}

      {/* Theme Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        {themeCards.map((item) => {
          const active = selectedTheme === item.theme;
          return (
            <button
              key={item.theme}
              type="button"
              className="card"
              onClick={() => setSelectedTheme(active ? 'all' : item.theme)}
              style={{
                textAlign: 'left',
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                background: active ? 'var(--accent-soft)' : 'var(--white)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong style={{ color: 'var(--text-navy)' }}>{item.theme}</strong>
                <Badge variant={active ? 'navy' : 'blue'}>{item.count} items</Badge>
              </div>
              <div style={{ display: 'flex', gap: '10px', fontSize: '0.78rem', marginBottom: '8px' }}>
                <span style={{ color: 'var(--green-700)', fontWeight: 600 }}>
                  {item.positive} Positive
                </span>
                <span style={{ color: 'var(--red-600)', fontWeight: 600 }}>
                  {item.negative} Negative
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {item.topProblem}
              </p>
            </button>
          );
        })}
      </div>

      {/* Prioritized Feature Requests */}
      <div className="card" style={{ marginBottom: '18px' }}>
        <div className="card-header">
          <h3 className="card-title">Prioritized Feature Requests</h3>
          <Badge variant="blue">{sortedFeatures.length} Groups</Badge>
        </div>

        {sortedFeatures.length === 0 ? (
          <div className="empty-state">
            No feature requests grouped yet. Upload feedback and click &quot;Group Requests&quot;.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Requests</th>
                  <th>Priority</th>
                  <th>Estimated Impact</th>
                  <th>Reasoning</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedFeatures.map((feat) => (
                  <tr key={feat.id}>
                    <td>
                      <strong>{feat.title}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {feat.theme}
                      </div>
                    </td>
                    <td>
                      <Badge variant="blue">{feat.requestCount}</Badge>
                    </td>
                    <td>
                      <select
                        aria-label={`Priority for ${feat.title}`}
                        className="form-select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
                        value={feat.priority}
                        onChange={(e) =>
                          void updateFeaturePriorityManual(
                            feat.id,
                            e.target.value as FeaturePriority,
                            feat.estimatedImpact,
                            feat.priorityReasoning
                          )
                        }
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: '210px' }}>
                      {feat.estimatedImpact}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: '260px' }}>
                      {feat.priorityReasoning}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => void handleAddToRoadmap(feat)}
                      >
                        + Roadmap
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Common Problems & Theme Feed */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Common Customer Problems</h3>
            <Badge variant="red">{commonProblems.length} Issues</Badge>
          </div>
          {commonProblems.length === 0 ? (
            <div className="empty-state">No negative issues reported.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {commonProblems.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'var(--bg-page)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '0.85rem' }}>{p.customer}</strong>
                    <Badge variant="gray">{p.theme}</Badge>
                  </div>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{p.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              {selectedTheme === 'all' ? 'All Theme Feedback' : `${selectedTheme} Feedback`}
            </h3>
            {selectedTheme !== 'all' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedTheme('all')}
              >
                Show All
              </button>
            )}
          </div>
          {visibleItems.length === 0 ? (
            <div className="empty-state">No feedback items under this theme.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {visibleItems.map((f) => (
                <div
                  key={f.id}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'var(--bg-page)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '0.85rem' }}>{f.customer}</strong>
                    <Badge
                      variant={
                        f.sentiment === 'Positive'
                          ? 'green'
                          : f.sentiment === 'Negative'
                            ? 'red'
                            : 'blue'
                      }
                    >
                      {f.sentiment}
                    </Badge>
                  </div>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{f.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
