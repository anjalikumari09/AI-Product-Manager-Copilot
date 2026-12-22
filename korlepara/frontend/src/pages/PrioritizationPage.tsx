import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { FeaturePriority, FeatureRequestItem } from '../types';

const PRIORITY_ORDER: Record<FeaturePriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export const PrioritizationPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    features,
    runAiPrioritization,
    updateFeaturePriorityManual,
    addRoadmapItem,
    backendStatus,
  } = useApp();

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const sorted = useMemo(
    () =>
      [...features].sort(
        (a, b) =>
          PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
          b.requestCount - a.requestCount
      ),
    [features]
  );

  const handleRunAi = async () => {
    setLoading(true);
    const { isDemo } = await runAiPrioritization();
    setLoading(false);
    setNotice(
      isDemo
        ? 'Prioritization updated using Demo Mode rules (configure GEMINI_API_KEY for live Gemini analysis).'
        : 'Prioritization and impact analysis updated using Gemini AI.'
    );
    window.setTimeout(() => setNotice(''), 4000);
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
          <h2 className="page-heading">AI Prioritization &amp; Impact Analysis</h2>
          <p className="page-subtitle">
            Evaluate feature requests by customer demand, estimated impact, and priority reasoning.
          </p>
        </div>

        <div className="header-actions">
          <Badge variant={backendStatus.llmMode === 'live' ? 'green' : 'blue'}>
            {backendStatus.llmMode === 'live' ? 'Live Gemini AI' : 'Demo Mode'}
          </Badge>
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading || features.length === 0}
            onClick={() => void handleRunAi()}
          >
            <Sparkles size={15} />
            <span>{loading ? 'Analyzing...' : 'Run AI Prioritization'}</span>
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

      <div className="card">
        {sorted.length === 0 ? (
          <div className="empty-state">
            No aggregated feature requests to prioritize yet.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Requests</th>
                  <th>Priority</th>
                  <th>Estimated Customer Impact</th>
                  <th>Reasoning</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((feat) => (
                  <tr key={feat.id}>
                    <td>
                      <strong>{feat.title}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {feat.theme}
                      </div>
                    </td>
                    <td>{feat.requestCount}</td>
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
                    <td style={{ color: 'var(--text-secondary)', maxWidth: '220px' }}>
                      {feat.estimatedImpact}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: '260px' }}>
                      {feat.priorityReasoning}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => void handleAddToRoadmap(feat)}
                        >
                          + Roadmap
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate('/prd')}
                        >
                          PRD
                        </button>
                      </div>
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
