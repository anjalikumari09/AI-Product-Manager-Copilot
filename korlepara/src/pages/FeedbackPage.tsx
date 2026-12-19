import React, { useMemo, useRef, useState } from 'react';
import { Plus, Search, Trash2, Upload } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import {
  FeedbackCategory,
  FeedbackTheme,
  FeedbackType,
  Sentiment,
} from '../types';
import { parseFeedbackContent } from '../utils/feedbackParser';

const CATEGORIES: FeedbackCategory[] = [
  'Feature Request',
  'Bug',
  'Usability',
  'Performance',
  'Pricing',
  'Integration',
];

const THEMES: FeedbackTheme[] = [
  'Integrations',
  'Performance',
  'UI/UX',
  'Onboarding',
  'Pricing',
  'AI Features',
];

const SENTIMENTS: Sentiment[] = ['Positive', 'Neutral', 'Negative'];

export const FeedbackPage: React.FC = () => {
  const {
    feedback,
    addManualFeedback,
    uploadFeedbackBatch,
    correctFeedbackClassification,
    removeFeedback,
    globalSearch,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Manual feedback / support ticket form
  const [customer, setCustomer] = useState('');
  const [source, setSource] = useState('Manual Entry');
  const [entryType, setEntryType] = useState<FeedbackType>('Customer Feedback');
  const [text, setText] = useState('');

  // Filters
  const [typeFilter, setTypeFilter] = useState<'all' | FeedbackType>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | Sentiment>('all');
  const [localSearch, setLocalSearch] = useState('');

  // Feedback status
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const effectiveSearch = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return feedback.filter((item) => {
      const okType = typeFilter === 'all' || item.type === typeFilter;
      const okSent = sentimentFilter === 'all' || item.sentiment === sentimentFilter;
      const okSearch =
        !effectiveSearch ||
        item.customer.toLowerCase().includes(effectiveSearch) ||
        item.text.toLowerCase().includes(effectiveSearch) ||
        item.theme.toLowerCase().includes(effectiveSearch);
      return okType && okSent && okSearch;
    });
  }, [feedback, typeFilter, sentimentFilter, effectiveSearch]);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.trim() || !text.trim()) {
      setErrorMsg('Please enter both customer name and feedback text.');
      return;
    }

    setErrorMsg('');
    setLoading(true);
    const res = await addManualFeedback({
      customer,
      source,
      type: entryType,
      text,
    });
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Could not save entry.');
      return;
    }

    setCustomer('');
    setText('');
    setShowAddForm(false);
    setSuccessMsg(`${entryType} saved and classified.`);
    window.setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleFileUpload = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'csv' && ext !== 'json' && ext !== 'txt') {
      setErrorMsg('Please upload a .csv, .json, or .txt file.');
      return;
    }

    try {
      setErrorMsg('');
      setLoading(true);
      const raw = await file.text();
      const parsed = parseFeedbackContent(raw, ext, entryType);
      if (parsed.length === 0) {
        setLoading(false);
        setErrorMsg('No valid rows found in file.');
        return;
      }

      const res = await uploadFeedbackBatch(parsed);
      setLoading(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Upload failed.');
        return;
      }

      setSuccessMsg(
        `Imported ${res.added} item(s) from ${file.name}${
          res.skipped > 0 ? ` (${res.skipped} duplicate(s) skipped)` : ''
        }.`
      );
      window.setTimeout(() => setSuccessMsg(''), 3500);
    } catch {
      setLoading(false);
      setErrorMsg(`Could not parse ${file.name}.`);
    }
  };

  const handleDelete = async (id: string, customerName: string) => {
    if (!window.confirm(`Delete feedback from "${customerName}"?`)) return;
    await removeFeedback(id);
    setSuccessMsg('Feedback deleted.');
    window.setTimeout(() => setSuccessMsg(''), 2500);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Customer Feedback &amp; Support Tickets</h2>
          <p className="page-subtitle">
            Collect feedback manually or via CSV/JSON/TXT, and review or correct classifications.
          </p>
        </div>

        <div className="header-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,.txt"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFileUpload(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            <span>{loading ? 'Uploading...' : 'Upload CSV / JSON / TXT'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            <Plus size={15} />
            <span>{showAddForm ? 'Close Form' : 'Add Feedback / Ticket'}</span>
          </button>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      {showAddForm && (
        <form className="card" style={{ marginBottom: '18px' }} onSubmit={(e) => void handleManualSubmit(e)}>
          <div className="card-header">
            <h3 className="card-title">New Customer Feedback or Support Ticket</h3>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '12px',
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="fb-type">
                Entry Type
              </label>
              <select
                id="fb-type"
                className="form-select"
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as FeedbackType)}
              >
                <option value="Customer Feedback">Customer Feedback</option>
                <option value="Support Ticket">Support Ticket</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fb-customer">
                Customer Name
              </label>
              <input
                id="fb-customer"
                className="form-input"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="e.g. Acme Corp"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fb-source">
                Source / Channel
              </label>
              <input
                id="fb-source"
                className="form-input"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Intercom, Zendesk, Interview..."
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="fb-text">
              Message / Ticket Details
            </label>
            <textarea
              id="fb-text"
              className="form-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe the customer request or support issue..."
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save & Classify'}
          </button>
        </form>
      )}

      <div className="card">
        <div className="toolbar-row">
          <div className="filter-pills">
            {(['all', 'Customer Feedback', 'Support Ticket'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`pill-btn ${typeFilter === t ? 'active' : ''}`}
                onClick={() => setTypeFilter(t)}
              >
                {t === 'all' ? 'All Types' : t}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              aria-label="Filter by sentiment"
              className="form-select"
              style={{ width: 'auto' }}
              value={sentimentFilter}
              onChange={(e) => setSentimentFilter(e.target.value as 'all' | Sentiment)}
            >
              <option value="all">All Sentiments</option>
              {SENTIMENTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="input-with-icon" style={{ width: '230px' }}>
              <span className="input-icon-left">
                <Search size={14} />
              </span>
              <input
                type="search"
                className="form-input"
                placeholder="Filter feedback..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">No feedback records match your current filters.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Feedback</th>
                  <th>Category</th>
                  <th>Sentiment</th>
                  <th>Theme</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.customer}</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {item.source} • {item.date}
                      </div>
                    </td>
                    <td>
                      <Badge variant={item.type === 'Support Ticket' ? 'amber' : 'blue'}>
                        {item.type}
                      </Badge>
                    </td>
                    <td style={{ maxWidth: '340px', color: 'var(--text-secondary)' }}>
                      {item.text}
                    </td>
                    <td>
                      <select
                        aria-label={`Category for ${item.customer}`}
                        className="form-select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.78rem' }}
                        value={item.category}
                        onChange={(e) =>
                          void correctFeedbackClassification(item.id, {
                            category: e.target.value as FeedbackCategory,
                            sentiment: item.sentiment,
                            theme: item.theme,
                          })
                        }
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Sentiment for ${item.customer}`}
                        className="form-select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.78rem' }}
                        value={item.sentiment}
                        onChange={(e) =>
                          void correctFeedbackClassification(item.id, {
                            category: item.category,
                            sentiment: e.target.value as Sentiment,
                            theme: item.theme,
                          })
                        }
                      >
                        {SENTIMENTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Theme for ${item.customer}`}
                        className="form-select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.78rem' }}
                        value={item.theme}
                        onChange={(e) =>
                          void correctFeedbackClassification(item.id, {
                            category: item.category,
                            sentiment: item.sentiment,
                            theme: e.target.value as FeedbackTheme,
                          })
                        }
                      >
                        {THEMES.map((th) => (
                          <option key={th} value={th}>
                            {th}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        title="Delete"
                        onClick={() => void handleDelete(item.id, item.customer)}
                      >
                        <Trash2 size={13} />
                      </button>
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
