import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import {
  FeedbackCategory,
  FeedbackTheme,
  FeedbackType,
  Sentiment,
} from '../types';
import { parseFeedbackContent } from '../utils/feedbackParser';
import { extractTextFromPdf } from '../utils/pdfExtractor';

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

const SAMPLE_FEEDBACK_CSV = `customer,feedback
Horizon Labs,"Please add automatic Jira sync so engineering gets prioritized items faster."
BrightPath,"Love how clean and fast the upload workflow is for our weekly user reviews!"
Summit Tech,"Dashboard search gets slow when we upload larger feedback CSV batches."`;

interface UploadSummary {
  fileName: string;
  added: number;
  skipped: number;
  positive: number;
  neutral: number;
  negative: number;
}

export const FeedbackPage: React.FC = () => {
  const navigate = useNavigate();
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
  const [isDragging, setIsDragging] = useState(false);

  const [customer, setCustomer] = useState('');
  const [source, setSource] = useState('Manual Entry');
  const [entryType, setEntryType] = useState<FeedbackType>('Customer Feedback');
  const [text, setText] = useState('');

  const [typeFilter, setTypeFilter] = useState<'all' | FeedbackType>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | Sentiment>('all');
  const [localSearch, setLocalSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastUpload, setLastUpload] = useState<UploadSummary | null>(null);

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

  const importRawFeedback = async (
    raw: string,
    ext: 'csv' | 'json' | 'txt' | 'pdf',
    fileName: string
  ) => {
    try {
      setErrorMsg('');
      setLoading(true);
      const parsed = parseFeedbackContent(raw, ext, entryType);
      if (parsed.length === 0) {
        setLoading(false);
        setErrorMsg(
          ext === 'pdf'
            ? 'Could not extract readable text from this PDF (it may be scanned or image-only). Try a text-based PDF, CSV, JSON, or TXT file.'
            : 'No valid feedback rows were found in this file.'
        );
        return;
      }

      const res = await uploadFeedbackBatch(parsed);
      setLoading(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Upload failed.');
        return;
      }

      setLastUpload({
        fileName,
        added: res.added,
        skipped: res.skipped,
        positive: parsed.filter((p) => p.sentiment === 'Positive').length,
        neutral: parsed.filter((p) => p.sentiment === 'Neutral').length,
        negative: parsed.filter((p) => p.sentiment === 'Negative').length,
      });

      setSuccessMsg(
        `Uploaded ${res.added} feedback item(s) from ${fileName}${
          res.skipped > 0 ? ` (${res.skipped} duplicate(s) skipped)` : ''
        }.`
      );
      window.setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setLoading(false);
      setErrorMsg(`Could not parse ${fileName}. Please check the file format.`);
    }
  };

  const handleFileUpload = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'csv' && ext !== 'json' && ext !== 'txt' && ext !== 'pdf') {
      setErrorMsg('Unsupported format. Please upload a .csv, .json, .txt, or .pdf file.');
      return;
    }

    try {
      setErrorMsg('');
      setLoading(true);
      const raw = ext === 'pdf' ? await extractTextFromPdf(file) : await file.text();
      await importRawFeedback(raw, ext, file.name);
    } catch {
      setLoading(false);
      setErrorMsg(`Could not read ${file.name}.`);
    }
  };

  const handleLoadSampleBatch = async () => {
    await importRawFeedback(SAMPLE_FEEDBACK_CSV, 'csv', 'sample-customer-feedback.csv');
  };

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_FEEDBACK_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-customer-feedback.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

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
          <h2 className="page-heading">Upload Customer Feedback</h2>
          <p className="page-subtitle">
            Drop a CSV, JSON, TXT, or PDF file to import customer feedback and auto-classify sentiment &amp; themes.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            <Plus size={15} />
            <span>{showAddForm ? 'Close Manual Form' : 'Add Single Feedback'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            <span>{loading ? 'Uploading...' : 'Choose File'}</span>
          </button>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      {/* Highlighted Customer Feedback Upload Section */}
      <div className="card upload-hero-card">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.json,.txt,.pdf"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFileUpload(file);
            e.target.value = '';
          }}
        />

        <div
          className={`dropzone upload-dropzone ${isDragging ? 'dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFileUpload(file);
          }}
        >
          <div className="upload-dropzone-icon">
            <Upload size={24} />
          </div>
          <h3 className="upload-dropzone-title">
            Drag &amp; drop your customer feedback file here
          </h3>
          <p className="upload-dropzone-subtitle">
            Supports <strong>.CSV</strong> (<code>customer,feedback</code>), <strong>.JSON</strong>, <strong>.TXT</strong>, and <strong>.PDF</strong> (text-based PDFs)
          </p>

          <div className="upload-dropzone-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
            >
              <FileSpreadsheet size={15} />
              <span>{loading ? 'Processing File...' : 'Browse CSV / JSON / TXT / PDF'}</span>
            </button>
            <button
              type="button"
              className="btn btn-soft"
              disabled={loading}
              onClick={() => void handleLoadSampleBatch()}
            >
              <Sparkles size={15} />
              <span>Try Sample Upload (3 items)</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleDownloadSampleCsv}
            >
              <Download size={15} />
              <span>Download Sample CSV</span>
            </button>
          </div>
        </div>

        {lastUpload && (
          <div className="upload-summary-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <CheckCircle2 size={16} color="#047857" />
              <strong>{lastUpload.fileName}</strong>
              <Badge variant="green">{lastUpload.added} Added</Badge>
              {lastUpload.skipped > 0 && (
                <Badge variant="gray">{lastUpload.skipped} Skipped</Badge>
              )}
              <Badge variant="blue">{lastUpload.positive} Positive</Badge>
              <Badge variant="amber">{lastUpload.neutral} Neutral</Badge>
              <Badge variant="red">{lastUpload.negative} Negative</Badge>
            </div>

            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => navigate('/themes')}
            >
              <span>Explore Themes</span>
              <ArrowRight size={13} />
            </button>
          </div>
        )}
      </div>

      {showAddForm && (
        <form className="card" style={{ marginBottom: '18px' }} onSubmit={(e) => void handleManualSubmit(e)}>
          <div className="card-header">
            <h3 className="card-title">Add Single Customer Feedback or Support Ticket</h3>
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
                {t === 'all' ? `All (${feedback.length})` : t}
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
