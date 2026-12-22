import React, { useState } from 'react';
import { Download, Layers, MessageSquare, Sparkles, TrendingUp } from 'lucide-react';
import { Badge } from '../components/Badge';
import { SentimentDonutChart, ThemeProgressChart } from '../components/SimpleCharts';
import { StatCard } from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { FeedbackTheme, ReportSummary } from '../types';

export const ReportsPage: React.FC = () => {
  const { feedback, features, reports, generateReportSnapshot } = useApp();
  const [selectedReport, setSelectedReport] = useState<ReportSummary | null>(null);
  const [generating, setGenerating] = useState(false);

  const activeReport = selectedReport
    ? reports.find((r) => r.id === selectedReport.id) || reports[0]
    : reports[0];

  const positive = feedback.filter((f) => f.sentiment === 'Positive').length;
  const neutral = feedback.filter((f) => f.sentiment === 'Neutral').length;
  const negative = feedback.filter((f) => f.sentiment === 'Negative').length;
  const highPriority = features.filter((f) => f.priority === 'High');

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

  const handleGenerate = async () => {
    setGenerating(true);
    const created = await generateReportSnapshot();
    setSelectedReport(created);
    setGenerating(false);
  };

  const handleExport = () => {
    if (!activeReport) return;
    const md = `# ${activeReport.title}\nPeriod: ${activeReport.period}\n\n## Metrics\n- Total Feedback: ${feedback.length}\n- Total Feature Requests: ${features.length}\n- High-Priority Features: ${highPriority.length}\n\n## Summary\n${activeReport.summary}\n\n## Highlights\n${activeReport.highlights.map((h) => `- ${h}`).join('\n')}\n`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Reporting &amp; Insights Dashboard</h2>
          <p className="page-subtitle">
            Executive metrics, sentiment distribution, top themes, and exportable reports.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={!activeReport}
            onClick={handleExport}
          >
            <Download size={15} />
            <span>Export Report (.md)</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={generating}
            onClick={() => void handleGenerate()}
          >
            <Sparkles size={15} />
            <span>{generating ? 'Generating...' : 'Generate Report'}</span>
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Feedback"
          value={feedback.length}
          note={`${positive} Positive • ${negative} Negative`}
          icon={<MessageSquare size={17} />}
        />
        <StatCard
          label="Total Feature Requests"
          value={features.length}
          note="Aggregated groups"
          icon={<Layers size={17} />}
        />
        <StatCard
          label="High-Priority Features"
          value={highPriority.length}
          note="Immediate focus"
          icon={<TrendingUp size={17} />}
        />
        <StatCard
          label="Saved Reports"
          value={reports.length}
          note="Ready for export"
          icon={<Download size={17} />}
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Sentiment Distribution</h3>
          </div>
          <SentimentDonutChart positive={positive} neutral={neutral} negative={negative} />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Top Customer Feedback Themes</h3>
          </div>
          <ThemeProgressChart items={themeCounts} />
        </div>
      </div>

      <div className="grid-sidebar-split">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Saved Reports</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {reports.map((rep) => {
              const active = activeReport?.id === rep.id;
              return (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => setSelectedReport(rep)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                    background: active ? 'var(--accent-soft)' : 'var(--bg-page)',
                    color: active ? 'var(--accent)' : 'var(--text-navy)',
                    fontWeight: 600,
                    fontSize: '0.84rem',
                  }}
                >
                  <div>{rep.title}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {rep.period}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {activeReport && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">{activeReport.title}</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {activeReport.period}
                </span>
              </div>
              <Badge variant="blue">{activeReport.createdAt}</Badge>
            </div>

            <div className="prd-section">
              <h4>Summary</h4>
              <p style={{ color: 'var(--text-secondary)' }}>{activeReport.summary}</p>
            </div>

            <div className="prd-section">
              <h4>Key Highlights</h4>
              <ul>
                {activeReport.highlights.map((h, idx) => (
                  <li key={idx}>{h}</li>
                ))}
              </ul>
            </div>

            <div className="prd-section">
              <h4>High-Priority Features</h4>
              {highPriority.length === 0 ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  No High-priority features currently listed.
                </p>
              ) : (
                <ul>
                  {highPriority.map((f) => (
                    <li key={f.id}>
                      <strong>{f.title}</strong> ({f.requestCount} requests)
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
