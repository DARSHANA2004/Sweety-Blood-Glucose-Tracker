import React from 'react';
import Header from '../components/Header';

export default function Profile({ user, totalReadings, onLogout }) {
  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase();

  return (
    <div className="stack-lg">
      <Header
        eyebrow="ACCOUNT"
        title="Profile"
        subtitle="Manage your Sweety account details and session."
        user={user}
      />

      <section className="card" style={{ maxWidth: 540 }}>
        <div className="stack">
          <div className="sidebar-user" style={{ padding: 0 }}>
            <span className="avatar" style={{ width: 54, height: 54, fontSize: '1.25rem' }}>
              {initial}
            </span>
            <div>
              <h2 style={{ marginBottom: '0.15rem' }}>{user?.name}</h2>
              <p className="muted" style={{ margin: 0 }}>
                {user?.email}
              </p>
            </div>
          </div>

          <div className="mini-stat">
            <span>Total readings recorded</span>
            <strong>{totalReadings}</strong>
          </div>

          <div>
            <button type="button" className="btn btn-secondary" onClick={onLogout}>
              Log out of Sweety
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
