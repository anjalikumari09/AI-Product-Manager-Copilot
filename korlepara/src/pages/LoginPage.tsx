import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const { loginUser, registerUser } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Product Manager');
  const [email, setEmail] = useState('alex.morgan@pmcopilot.ai');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setError('');
    setLoading(true);

    const res =
      mode === 'login'
        ? await loginUser(email, password)
        : await registerUser(name, email, password, role);

    setLoading(false);

    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    navigate('/overview', { replace: true });
  };

  const handleDemo = async () => {
    setError('');
    setLoading(true);
    await loginUser('alex.morgan@pmcopilot.ai', 'demo1234');
    setLoading(false);
    navigate('/overview', { replace: true });
  };

  return (
    <div className="login-canvas">
      <div className="login-card">
        <div className="login-brand-head">
          <div className="brand-logo">
            <BarChart3 size={18} />
          </div>
          <h1 className="login-title">Product Copilot</h1>
        </div>

        <div className="tab-toggle">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setEmail('');
              setPassword('');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={(e) => void handleSubmit(e)}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="auth-role">
                  Role
                </label>
                <input
                  id="auth-role"
                  className="form-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 4 characters"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <button
          type="button"
          className="btn btn-soft btn-block"
          style={{ marginTop: '10px' }}
          onClick={() => void handleDemo()}
          disabled={loading}
        >
          Use Demo Account
        </button>
      </div>
    </div>
  );
};
