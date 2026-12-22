import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  FileText,
  Kanban,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  PieChart,
  Settings,
  Sparkles,
  Tag,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const { user, logout } = useApp();

  const navItems = [
    { to: '/overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
    { to: '/feedback', label: 'Upload Feedback', icon: <Upload size={17} />, highlight: true },
    { to: '/analytics', label: 'Analytics', icon: <Activity size={17} /> },
    { to: '/themes', label: 'Themes', icon: <Tag size={17} /> },
    { to: '/features', label: 'Feature Requests', icon: <Layers size={17} /> },
    { to: '/prioritization', label: 'Prioritization', icon: <ListChecks size={17} /> },
    { to: '/prd', label: 'PRD Generator', icon: <FileText size={17} /> },
    { to: '/roadmap', label: 'Roadmap', icon: <Kanban size={17} /> },
    { to: '/assistant', label: 'AI Assistant', icon: <Sparkles size={17} /> },
    { to: '/reports', label: 'Reports', icon: <PieChart size={17} /> },
    { to: '/settings', label: 'Settings', icon: <Settings size={17} /> },
  ];

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpenMobile ? 'open' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`sidebar ${isOpenMobile ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <BarChart3 size={18} />
          </div>
          <span className="brand-title">Product Copilot</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `nav-item ${item.highlight ? 'nav-item-featured' : ''} ${isActive ? 'active' : ''}`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{user?.initials || 'PM'}</div>
            <div style={{ minWidth: 0 }}>
              <div className="user-name">{user?.name || 'Alex Morgan'}</div>
              <div className="user-role">{user?.role || 'Product Manager'}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon-logout"
            onClick={logout}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>
    </>
  );
};
