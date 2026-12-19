import React from 'react';

interface BarItem {
  label: string;
  value: number;
}

export const SimpleBarChart: React.FC<{ data: BarItem[]; ariaLabel?: string }> = ({
  data,
  ariaLabel = 'Bar chart',
}) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="bar-chart" role="img" aria-label={ariaLabel}>
      {data.map((item) => {
        const heightPercent = Math.round((item.value / maxValue) * 100);
        return (
          <div className="bar-col" key={item.label}>
            <span className="bar-value">{item.value}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ height: `${heightPercent}%` }}
                title={`${item.label}: ${item.value}`}
              />
            </div>
            <span className="bar-label">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};

interface SentimentDonutProps {
  positive: number;
  neutral: number;
  negative: number;
}

export const SentimentDonutChart: React.FC<SentimentDonutProps> = ({
  positive,
  neutral,
  negative,
}) => {
  const total = Math.max(positive + neutral + negative, 1);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  const posLen = (positive / total) * circumference;
  const neuLen = (neutral / total) * circumference;
  const negLen = (negative / total) * circumference;

  const posPct = Math.round((positive / total) * 100);

  return (
    <div className="donut-layout">
      <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label="Sentiment distribution">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="14" />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#059669"
          strokeWidth="14"
          strokeDasharray={`${posLen} ${circumference}`}
          transform="rotate(-90 70 70)"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#2563eb"
          strokeWidth="14"
          strokeDasharray={`${neuLen} ${circumference}`}
          strokeDashoffset={-posLen}
          transform="rotate(-90 70 70)"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#dc2626"
          strokeWidth="14"
          strokeDasharray={`${negLen} ${circumference}`}
          strokeDashoffset={-(posLen + neuLen)}
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="67" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0f172a">
          {posPct}%
        </text>
        <text x="70" y="84" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b">
          Positive
        </text>
      </svg>

      <div className="donut-legend">
        <div className="donut-legend-row">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#059669' }} />
            Positive
          </span>
          <strong>{positive}</strong>
        </div>
        <div className="donut-legend-row">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#2563eb' }} />
            Neutral
          </span>
          <strong>{neutral}</strong>
        </div>
        <div className="donut-legend-row">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#dc2626' }} />
            Negative
          </span>
          <strong>{negative}</strong>
        </div>
      </div>
    </div>
  );
};

interface ProgressBarItem {
  label: string;
  count: number;
  total: number;
}

export const ThemeProgressChart: React.FC<{ items: ProgressBarItem[] }> = ({ items }) => {
  return (
    <div className="progress-list">
      {items.map((item) => {
        const pct = item.total > 0 ? Math.round((item.count / item.total) * 100) : 0;
        return (
          <div key={item.label}>
            <div className="progress-row-top">
              <span>{item.label}</span>
              <span>
                {item.count} ({pct}%)
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
