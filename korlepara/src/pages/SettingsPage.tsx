import React, { useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const { user, workspace, updateProfile, updateWorkspaceInfo, logout, backendStatus } =
    useApp();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || '');
  const [wsName, setWsName] = useState(workspace.name);
  const [wsDesc, setWsDesc] = useState(workspace.description);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !wsName.trim()) {
      setErrorMsg('User name and Workspace name are required.');
      return;
    }
    setErrorMsg('');
    setSaving(true);
    await Promise.all([
      updateProfile(name, role),
      updateWorkspaceInfo(wsName, wsDesc),
    ]);
    setSaving(false);
    setSuccessMsg('Profile and workspace settings saved.');
    window.setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Settings</h2>
          <p className="page-subtitle">
            Manage your profile, workspace details, and session.
          </p>
        </div>

        <Badge variant={backendStatus.llmMode === 'live' ? 'green' : 'blue'}>
          {backendStatus.llmMode === 'live'
            ? `Gemini Live (${backendStatus.llmModel})`
            : 'Demo AI Mode'}
        </Badge>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <form onSubmit={(e) => void handleSave(e)}>
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">User Profile</h3>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="set-name">
                Full Name
              </label>
              <input
                id="set-name"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="set-email">
                Email
              </label>
              <input
                id="set-email"
                className="form-input"
                value={user?.email || ''}
                disabled
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="set-role">
                Role
              </label>
              <input
                id="set-role"
                className="form-input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Workspace</h3>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="set-ws-name">
                Workspace Name
              </label>
              <input
                id="set-ws-name"
                className="form-input"
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="set-ws-desc">
                Description
              </label>
              <textarea
                id="set-ws-desc"
                className="form-textarea"
                value={wsDesc}
                onChange={(e) => setWsDesc(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="toolbar-row">
          <button type="button" className="btn btn-secondary" onClick={logout}>
            <LogOut size={15} />
            <span>Log Out</span>
          </button>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
