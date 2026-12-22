import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/overview': 'Overview',
  '/feedback': 'Upload Feedback',
  '/analytics': 'Analytics',
  '/themes': 'Themes',
  '/features': 'Feature Requests',
  '/prioritization': 'Prioritization',
  '/prd': 'PRD Generator',
  '/roadmap': 'Roadmap',
  '/assistant': 'AI Assistant',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { workspace, user, globalSearch, setGlobalSearch } = useApp();

  const title = ROUTE_TITLES[location.pathname] || 'Product Copilot';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (location.pathname !== '/feedback' && globalSearch.trim()) {
      navigate('/feedback');
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <h1 className="topbar-title">{title}</h1>
        <span className="workspace-pill">{workspace.name}</span>
      </div>

      <div className="topbar-right">
        <form className="topbar-search input-with-icon" onSubmit={handleSearchSubmit}>
          <span className="input-icon-left">
            <Search size={14} />
          </span>
          <input
            type="search"
            className="form-input"
            placeholder="Search feedback..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            aria-label="Search feedback"
          />
        </form>

        <button
          type="button"
          className="user-chip"
          style={{ border: 'none', background: 'transparent' }}
          onClick={() => navigate('/settings')}
          title="User profile & settings"
        >
          <div className="user-avatar">{user?.initials || 'PM'}</div>
          <span className="user-name">{user?.name || 'Alex Morgan'}</span>
        </button>
      </div>
    </header>
  );
};
