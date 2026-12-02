import React from 'react';

export default function Header({ eyebrow, title, subtitle, user, onOpenProfile, rightSlot }) {
  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase();

  return (
    <header className="page-header">
      <div>
        {eyebrow && <div className="eyebrow-date">{eyebrow}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>

      <div className="button-row" style={{ alignItems: 'center' }}>
        {rightSlot}
        {onOpenProfile && (
          <button type="button" className="profile-pill" onClick={onOpenProfile}>
            <span className="avatar" style={{ width: 28, height: 28, fontSize: '0.8rem' }}>
              {initial}
            </span>
            <span>Profile</span>
          </button>
        )}
      </div>
    </header>
  );
}
