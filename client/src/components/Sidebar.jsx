import React from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'add', label: 'Add Reading', icon: '+' },
  { id: 'reports', label: 'Reports', icon: '◫' },
  { id: 'history', label: 'History', icon: '☰' },
  { id: 'profile', label: 'Profile', icon: '○' },
];

export default function Sidebar({ activePage, onNavigate, user, onLogout }) {
  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase();

  return (
    <>
      <aside className="sidebar" aria-label="Main navigation">
        <div>
          <div className="sidebar-brand">
            <p className="sidebar-title">
              <span className="brand-dot" aria-hidden="true" />
              Sweety
            </p>
            <p className="sidebar-tagline">Your glucose, your health</p>
          </div>

          <nav className="nav-list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="avatar" aria-hidden="true">
              {initial}
            </span>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-email">{user?.email}</div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-small" onClick={onLogout}>
            Log out
          </button>
        </div>
      </aside>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
