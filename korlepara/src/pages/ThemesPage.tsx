import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { FeedbackTheme } from '../types';

const THEMES: FeedbackTheme[] = [
  'Integrations',
  'Performance',
  'UI/UX',
  'Onboarding',
  'Pricing',
  'AI Features',
];

export const ThemesPage: React.FC = () => {
  const navigate = useNavigate();
  const { feedback } = useApp();
  const [selectedTheme, setSelectedTheme] = useState<'all' | FeedbackTheme>('all');

  const themeCards = useMemo(() => {
    return THEMES.map((theme) => {
      const items = feedback.filter((f) => f.theme === theme);
      const positive = items.filter((f) => f.sentiment === 'Positive').length;
      const negative = items.filter((f) => f.sentiment === 'Negative').length;
      const neutral = items.filter((f) => f.sentiment === 'Neutral').length;
      const topProblem =
        items.find((f) => f.sentiment === 'Negative')?.text ||
        items[0]?.text ||
        'No feedback recorded for this theme yet.';
      return { theme, count: items.length, positive, negative, neutral, topProblem };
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Recurring Themes &amp; Customer Problems</h2>
          <p className="page-subtitle">
            Explore extracted feedback themes and common issues reported by users.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/features')}
        >
          View Aggregated Feature Requests
        </button>
      </div>

      {/* Theme Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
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
