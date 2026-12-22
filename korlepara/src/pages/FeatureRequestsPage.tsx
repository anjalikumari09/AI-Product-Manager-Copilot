import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, RefreshCw, Search } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';

export const FeatureRequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const { features, aggregateFeaturesFromFeedback } = useApp();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...features]
      .filter(
        (f) =>
          !q ||
          f.title.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          f.theme.toLowerCase().includes(q)
      )
      .sort((a, b) => b.requestCount - a.requestCount);
  }, [features, search]);

  const handleAggregate = async () => {
    setLoading(true);
    const { isDemo } = await aggregateFeaturesFromFeedback();
    setLoading(false);
    setNotice(
      isDemo
        ? 'Aggregated feature requests from feedback (Demo Mode).'
        : 'Aggregated feature requests from feedback using Gemini AI.'
    );
    window.setTimeout(() => setNotice(''), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Aggregated Feature Requests</h2>
          <p className="page-subtitle">
            Similar customer requests grouped together with request counts.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={() => void handleAggregate()}
          >
            <RefreshCw size={15} />
            <span>{loading ? 'Grouping...' : 'Group From Feedback'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/prioritization')}
          >
            Prioritize Features
          </button>
        </div>
      </div>

      {notice && <div className="alert alert-info">{notice}</div>}

      <div className="card">
        <div className="toolbar-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={16} color="#2563eb" />
            <strong>{sorted.length} Feature Groups</strong>
          </div>

          <div className="input-with-icon" style={{ width: '250px' }}>
            <span className="input-icon-left">
              <Search size={14} />
            </span>
            <input
              type="search"
              className="form-input"
              placeholder="Search feature requests..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="empty-state">
            No feature requests found. Add feedback or click "Group From Feedback".
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Feature Request</th>
                  <th>Theme</th>
                  <th>Customer Requests</th>
                  <th>Current Priority</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                        {item.description}
                      </div>
                    </td>
                    <td>
                      <Badge variant="gray">{item.theme}</Badge>
                    </td>
                    <td>
                      <Badge variant="blue">{item.requestCount} requests</Badge>
                    </td>
                    <td>
                      <Badge
                        variant={
                          item.priority === 'High'
                            ? 'red'
                            : item.priority === 'Medium'
                              ? 'amber'
                              : 'gray'
                        }
                      >
                        {item.priority}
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
