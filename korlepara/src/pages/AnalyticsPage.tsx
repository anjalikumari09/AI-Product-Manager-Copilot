import React, { useRef, useState } from 'react';
import { Activity, BarChart2, Upload, Users } from 'lucide-react';
import { Badge } from '../components/Badge';
import { SimpleBarChart } from '../components/SimpleCharts';
import { StatCard } from '../components/StatCard';
import { useApp } from '../context/AppContext';

const SAMPLE_ANALYTICS_CSV = `period,activeUsers,engagementRate,sessions
Jan 2027,2280,76,8640
Feb 2027,2490,78,9420`;

export const AnalyticsPage: React.FC = () => {
  const { analytics, uploadAnalyticsCsv } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [csvPaste, setCsvPaste] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const latest = analytics[analytics.length - 1];
  const avgEngagement = analytics.length
    ? Math.round(
        analytics.reduce((sum, item) => sum + item.engagementRate, 0) / analytics.length
      )
    : 0;
  const totalSessions = analytics.reduce((sum, item) => sum + item.sessions, 0);
  const usesSample = analytics.some((a) => a.source === 'Sample Data');

  const handleUploadText = async (csvText: string, label: string) => {
    setErrorMsg('');
    setLoading(true);
    const res = await uploadAnalyticsCsv(csvText);
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Could not parse analytics CSV.');
      return;
    }

    setCsvPaste('');
    setShowPaste(false);
    setSuccessMsg(`Imported ${res.count} analytics period(s) from ${label}.`);
    window.setTimeout(() => setSuccessMsg(''), 3500);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Product Analytics</h2>
          <p className="page-subtitle">
            Monitor active users, engagement, and usage trends or upload CSV analytics exports.
          </p>
        </div>

        <div className="header-actions">
          {usesSample && <Badge variant="blue">Includes Sample Data</Badge>}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void file.text().then((txt) => handleUploadText(txt, file.name));
              }
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowPaste((prev) => !prev)}
          >
            {showPaste ? 'Close Paste' : 'Paste CSV'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            <span>{loading ? 'Uploading...' : 'Upload Analytics CSV'}</span>
          </button>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      {showPaste && (
        <div className="card" style={{ marginBottom: '18px' }}>
          <div className="card-header">
            <h3 className="card-title">Paste Product Analytics CSV</h3>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setCsvPaste(SAMPLE_ANALYTICS_CSV)}
            >
              Load Sample CSV
            </button>
          </div>
          <div className="form-group">
            <textarea
              className="form-textarea"
              rows={4}
              value={csvPaste}
              onChange={(e) => setCsvPaste(e.target.value)}
              placeholder="period,activeUsers,engagementRate,sessions"
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!csvPaste.trim() || loading}
            onClick={() => void handleUploadText(csvPaste, 'CSV input')}
          >
            Import Metrics
          </button>
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Latest Active Users"
          value={latest ? latest.activeUsers.toLocaleString() : '0'}
          note={latest ? latest.period : 'No periods'}
          icon={<Users size={17} />}
        />
        <StatCard
          label="Avg Engagement Rate"
          value={`${avgEngagement}%`}
          note="Across tracked periods"
          icon={<Activity size={17} />}
        />
        <StatCard
          label="Total Sessions"
          value={totalSessions.toLocaleString()}
          note={`${analytics.length} periods tracked`}
          icon={<BarChart2 size={17} />}
        />
        <StatCard
          label="Latest Engagement"
          value={latest ? `${latest.engagementRate}%` : '0%'}
          note={latest ? latest.source : 'Sample Data'}
          icon={<Activity size={17} />}
        />
      </div>

      {analytics.length === 0 ? (
        <div className="card empty-state">Upload a CSV file to view product usage trends.</div>
      ) : (
        <>
          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Active Users Trend</h3>
                <Badge variant="blue">Users</Badge>
              </div>
              <SimpleBarChart
                data={analytics.map((a) => ({ label: a.period.split(' ')[0], value: a.activeUsers }))}
                ariaLabel="Active users trend"
              />
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Engagement Rate Trend (%)</h3>
                <Badge variant="navy">%</Badge>
              </div>
              <SimpleBarChart
                data={analytics.map((a) => ({
                  label: a.period.split(' ')[0],
                  value: a.engagementRate,
                }))}
                ariaLabel="Engagement rate trend"
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Usage Metrics Table</h3>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Active Users</th>
                    <th>Engagement Rate</th>
                    <th>Sessions</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.period}</strong>
                      </td>
                      <td>{row.activeUsers.toLocaleString()}</td>
                      <td>{row.engagementRate}%</td>
                      <td>{row.sessions.toLocaleString()}</td>
                      <td>
                        <Badge variant={row.source === 'CSV Upload' ? 'green' : 'gray'}>
                          {row.source}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
