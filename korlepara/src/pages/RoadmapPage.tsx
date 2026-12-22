import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import {
  FeaturePriority,
  FeedbackTheme,
  RoadmapStage,
  RoadmapStatus,
} from '../types';

const STAGES: RoadmapStage[] = ['Now', 'Next', 'Later'];
const STATUSES: RoadmapStatus[] = ['Planned', 'In Progress', 'Completed'];

export const RoadmapPage: React.FC = () => {
  const { roadmap, addRoadmapItem, updateRoadmapEntry, removeRoadmapEntry } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stage, setStage] = useState<RoadmapStage>('Next');
  const [status, setStatus] = useState<RoadmapStatus>('Planned');
  const [priority, setPriority] = useState<FeaturePriority>('Medium');
  const [timeline, setTimeline] = useState('Q1 2027');
  const [theme, setTheme] = useState<FeedbackTheme>('Integrations');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await addRoadmapItem({
      featureId: null,
      title: title.trim(),
      description: description.trim() || 'Planned product initiative.',
      stage,
      status,
      priority,
      timeline: timeline.trim() || 'Q1 2027',
      theme,
    });

    setTitle('');
    setDescription('');
    setShowForm(false);
    setSuccessMsg('Roadmap item added.');
    window.setTimeout(() => setSuccessMsg(''), 2500);
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!window.confirm(`Remove "${itemTitle}" from the roadmap?`)) return;
    await removeRoadmapEntry(id);
    setSuccessMsg('Roadmap item removed.');
    window.setTimeout(() => setSuccessMsg(''), 2500);
  };

  const statusVariant = (st: RoadmapStatus) => {
    if (st === 'Completed') return 'green';
    if (st === 'In Progress') return 'blue';
    return 'gray';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Product Roadmap</h2>
          <p className="page-subtitle">
            Organize features across Now, Next, and Later with status and delivery timeline.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus size={15} />
          <span>{showForm ? 'Close Form' : 'Add Roadmap Feature'}</span>
        </button>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {showForm && (
        <form className="card" style={{ marginBottom: '18px' }} onSubmit={(e) => void handleAdd(e)}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="rm-title">
                Feature Title
              </label>
              <input
                id="rm-title"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Feature name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rm-timeline">
                Timeline
              </label>
              <input
                id="rm-timeline"
                className="form-input"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="e.g. Jan 2027"
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '12px',
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="rm-stage">
                Stage
              </label>
              <select
                id="rm-stage"
                className="form-select"
                value={stage}
                onChange={(e) => setStage(e.target.value as RoadmapStage)}
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rm-status">
                Status
              </label>
              <select
                id="rm-status"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as RoadmapStatus)}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rm-priority">
                Priority
              </label>
              <select
                id="rm-priority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as FeaturePriority)}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rm-theme">
                Theme
              </label>
              <select
                id="rm-theme"
                className="form-select"
                value={theme}
                onChange={(e) => setTheme(e.target.value as FeedbackTheme)}
              >
                <option value="Integrations">Integrations</option>
                <option value="Performance">Performance</option>
                <option value="UI/UX">UI/UX</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Pricing">Pricing</option>
                <option value="AI Features">AI Features</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="rm-desc">
              Description
            </label>
            <input
              id="rm-desc"
              className="form-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary..."
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Save to Roadmap
          </button>
        </form>
      )}

      {/* Visual Now / Next / Later Columns */}
      <div className="roadmap-board" style={{ marginBottom: '20px' }}>
        {STAGES.map((colStage) => {
          const items = roadmap.filter((item) => item.stage === colStage);
          return (
            <div key={colStage} className="roadmap-col">
              <div className="roadmap-col-header">
                <span>{colStage}</span>
                <Badge variant="blue">{items.length}</Badge>
              </div>

              {items.length === 0 ? (
                <div className="empty-state" style={{ padding: '20px 10px' }}>
                  No items in {colStage}.
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="roadmap-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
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
                      <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
                    </div>

                    <div className="roadmap-card-title">{item.title}</div>
                    <div className="roadmap-card-desc">{item.description}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Timeline: {item.timeline}
                    </div>

                    <div className="roadmap-card-footer">
                      <select
                        aria-label={`Stage for ${item.title}`}
                        className="form-select"
                        style={{ width: 'auto', padding: '4px 6px', fontSize: '0.76rem' }}
                        value={item.stage}
                        onChange={(e) =>
                          void updateRoadmapEntry(item.id, {
                            stage: e.target.value as RoadmapStage,
                          })
                        }
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label={`Status for ${item.title}`}
                        className="form-select"
                        style={{ width: 'auto', padding: '4px 6px', fontSize: '0.76rem' }}
                        value={item.status}
                        onChange={(e) =>
                          void updateRoadmapEntry(item.id, {
                            status: e.target.value as RoadmapStatus,
                          })
                        }
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        title="Remove"
                        onClick={() => void handleDelete(item.id, item.title)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>

      {/* Clean Visual Timeline Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Visual Timeline Summary</h3>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timeline</th>
                <th>Feature</th>
                <th>Stage</th>
                <th>Status</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              {roadmap.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.timeline}</strong>
                  </td>
                  <td>{item.title}</td>
                  <td>
                    <Badge variant="blue">{item.stage}</Badge>
                  </td>
                  <td>
                    <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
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
      </div>
    </div>
  );
};
