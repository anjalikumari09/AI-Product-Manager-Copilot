import React, { useEffect, useState } from 'react';
import { Save, Sparkles } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { PRDDocument } from '../types';

export const PrdGeneratorPage: React.FC = () => {
  const { features, prds, generatePrdForFeature, savePrdEdits, backendStatus } = useApp();

  const [selectedFeatureId, setSelectedFeatureId] = useState(features[0]?.id || '');
  const [activePrdId, setActivePrdId] = useState(prds[0]?.id || '');

  const currentPrd: PRDDocument | undefined =
    prds.find((p) => p.id === activePrdId) || prds[0];

  const [title, setTitle] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [storiesText, setStoriesText] = useState('');
  const [criteriaText, setCriteriaText] = useState('');

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!currentPrd) return;
    setTitle(currentPrd.title);
    setProblemStatement(currentPrd.problemStatement);
    setProposedSolution(currentPrd.proposedSolution);
    setObjectivesText(currentPrd.objectives.join('\n'));
    setStoriesText(currentPrd.userStories.join('\n'));
    setCriteriaText(currentPrd.acceptanceCriteria.join('\n'));
  }, [currentPrd?.id]);

  const toLines = (val: string) =>
    val
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleGenerate = async () => {
    if (!selectedFeatureId) {
      setErrorMsg('Please select a feature request first.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    const { prd, isDemo } = await generatePrdForFeature(selectedFeatureId);
    setLoading(false);
    setActivePrdId(prd.id);
    setNotice(
      isDemo
        ? 'Generated PRD & User Stories in Demo Mode (clearly marked). Edit and save below.'
        : 'Generated PRD & User Stories using Gemini AI. Edit and save below.'
    );
    window.setTimeout(() => setNotice(''), 4000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPrd) return;
    if (!title.trim() || !problemStatement.trim()) {
      setErrorMsg('Title and Problem Statement are required.');
      return;
    }

    setErrorMsg('');
    setLoading(true);
    await savePrdEdits({
      ...currentPrd,
      title: title.trim(),
      problemStatement: problemStatement.trim(),
      proposedSolution: proposedSolution.trim(),
      objectives: toLines(objectivesText),
      userStories: toLines(storiesText),
      acceptanceCriteria: toLines(criteriaText),
    });
    setLoading(false);
    setNotice('PRD & User Stories saved to database.');
    window.setTimeout(() => setNotice(''), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">PRD &amp; User Story Generator</h2>
          <p className="page-subtitle">
            Generate structured PRDs and user stories from prioritized feature requests, then edit and save.
          </p>
        </div>

        <div className="header-actions">
          <Badge variant={backendStatus.llmMode === 'live' ? 'green' : 'blue'}>
            {backendStatus.llmMode === 'live' ? 'Live Gemini AI' : 'Demo Mode'}
          </Badge>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <div className="grid-sidebar-split">
        {/* Left: Generate from Feature + Saved PRDs */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Generate from Feature Request</h3>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prd-feature-select">
              Select Feature Request
            </label>
            <select
              id="prd-feature-select"
              className="form-select"
              value={selectedFeatureId}
              onChange={(e) => setSelectedFeatureId(e.target.value)}
            >
              {features.length === 0 ? (
                <option value="">No feature requests available</option>
              ) : (
                features.map((f) => (
                  <option key={f.id} value={f.id}>
                    [{f.priority}] {f.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={loading || features.length === 0}
            onClick={() => void handleGenerate()}
          >
            <Sparkles size={15} />
            <span>{loading ? 'Generating...' : 'Generate PRD & User Stories'}</span>
          </button>

          <div style={{ marginTop: '20px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
            <div className="form-label" style={{ marginBottom: '8px' }}>
              Saved PRDs ({prds.length})
            </div>
            {prds.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No saved PRDs yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {prds.map((doc) => {
                  const active = currentPrd?.id === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setActivePrdId(doc.id)}
                      style={{
                        textAlign: 'left',
                        padding: '9px 11px',
                        borderRadius: '8px',
                        border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                        background: active ? 'var(--accent-soft)' : 'var(--bg-page)',
                        color: active ? 'var(--accent)' : 'var(--text-navy)',
                        fontWeight: 600,
                        fontSize: '0.83rem',
                      }}
                    >
                      <div>{doc.title}</div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        Updated {doc.updatedAt}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Editable PRD & User Stories */}
        <div className="card">
          {!currentPrd ? (
            <div className="empty-state">
              Select a feature request on the left and click "Generate PRD & User Stories".
            </div>
          ) : (
            <form onSubmit={(e) => void handleSave(e)}>
              <div className="card-header">
                <h3 className="card-title">Edit PRD &amp; User Stories</h3>
                <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                  <Save size={14} />
                  <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prd-edit-title">
                  PRD Title
                </label>
                <input
                  id="prd-edit-title"
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prd-edit-problem">
                  Problem Statement
                </label>
                <textarea
                  id="prd-edit-problem"
                  className="form-textarea"
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prd-edit-solution">
                  Proposed Solution
                </label>
                <textarea
                  id="prd-edit-solution"
                  className="form-textarea"
                  value={proposedSolution}
                  onChange={(e) => setProposedSolution(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prd-edit-obj">
                  Objectives (one per line)
                </label>
                <textarea
                  id="prd-edit-obj"
                  className="form-textarea"
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prd-edit-stories">
                  User Stories (one per line)
                </label>
                <textarea
                  id="prd-edit-stories"
                  className="form-textarea"
                  value={storiesText}
                  onChange={(e) => setStoriesText(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="prd-edit-ac">
                  Acceptance Criteria (one per line)
                </label>
                <textarea
                  id="prd-edit-ac"
                  className="form-textarea"
                  value={criteriaText}
                  onChange={(e) => setCriteriaText(e.target.value)}
                />
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
