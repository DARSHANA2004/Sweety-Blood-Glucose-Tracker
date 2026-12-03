import React, { useState } from 'react';

const LANDING_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'benefits', label: 'Benefits' },
];

export default function Landing({ onOpenAuth }) {
  // Start on the section named in the URL (e.g. /#features) so deep links match.
  const [activeLink, setActiveLink] = useState(() => {
    const hash = typeof window === 'undefined' ? '' : window.location.hash.replace('#', '');
    return LANDING_LINKS.some((link) => link.id === hash) ? hash : 'home';
  });

  return (
    <div className="landing-shell" id="home">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-nav-left">
            <a href="#home" className="landing-brand">
              <span className="brand-drop-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2.5C12 2.5 5.5 9.8 5.5 14.5C5.5 18.1 8.4 21 12 21C15.6 21 18.5 18.1 18.5 14.5C18.5 9.8 12 2.5 12 2.5Z"
                    fill="#31464D"
                  />
                  <path
                    d="M8.5 14.5H10.3L11.4 12.2L12.8 16.5L13.9 14.5H15.6"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div className="landing-brand-text">
                <span className="landing-brand-name">Sweety</span>
                <span className="landing-brand-tag">Your Blood Glucose Companion</span>
              </div>
            </a>

            <nav className="landing-links" aria-label="Primary navigation">
              {LANDING_LINKS.map((link) => {
                const isActive = activeLink === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    className={isActive ? 'landing-link-active' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActiveLink(link.id)}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="landing-auth-actions">
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => onOpenAuth('login')}
            >
              Log in
            </button>
            <button
              type="button"
              className="btn btn-primary btn-small"
              onClick={() => onOpenAuth('register')}
            >
              Sign up
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Band */}
        <section className="hero-band">
          <div className="hero-band-inner">
            <div className="hero-content">
              <h1>
                Small checks. Better understanding.{' '}
                <span className="hero-accent-italic">Healthier habits.</span>
              </h1>
              <p className="hero-subtitle">
                Track your blood glucose, understand your daily patterns, and stay consistent
                with your health routine.
              </p>

              <div className="button-row" style={{ marginBottom: '1.15rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onOpenAuth('register')}
                >
                  Get Started →
                </button>
                <a href="#features" className="btn btn-secondary">
                  Explore Features
                </a>
              </div>

              <div className="hero-trust-row">
                <span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                  Private &amp; Secure
                </span>
                <span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 20h16" />
                    <path d="M7 16v-4" />
                    <path d="M12 16V8" />
                    <path d="M17 16V5" />
                  </svg>
                  Simple to Use
                </span>
                <span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 21s-7-4.5-9-9.2C1.4 8.1 4.1 4.5 7.7 4.5c2 0 3.5 1 4.3 2.3.8-1.3 2.3-2.3 4.3-2.3 3.6 0 6.3 3.6 4.7 7.3C19 16.5 12 21 12 21z" />
                  </svg>
                  Personal Health Tracker
                </span>
              </div>
            </div>

            {/* Visual Mockup (Meter + Phone Preview) */}
            <div className="hero-visual" aria-label="Sweety mobile dashboard illustration">
              <div className="floating-icon floating-heart" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 20s-6.5-4-8.5-8.5C2 8 4.4 5 7.6 5c1.8 0 3.3.9 4.4 2.2C13.1 5.9 14.6 5 16.4 5 19.6 5 22 8 20.5 11.5 18.5 16 12 20 12 20z"
                    fill="#7A949B"
                  />
                  <path
                    d="M7.5 11.5h2l1.2-2.2 1.5 4.2 1.2-2h2.1"
                    stroke="#fff"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="floating-icon floating-calendar" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#31464D" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="16" rx="3" />
                  <path d="M3 10h18M8 3v4M16 3v4" />
                  <path d="M9 15l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <div className="meter-card" aria-hidden="true">
                <div className="meter-strip" />
                <div className="meter-screen">
                  <strong>124</strong>
                  <span>mg/dL</span>
                </div>
                <div className="meter-drop" />
              </div>

              <div className="phone-mockup">
                <div className="phone-header">
                  <span className="phone-brand">
                    <span className="brand-dot" />
                    Sweety
                  </span>
                  <span className="phone-bell" aria-hidden="true">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#5A6D74"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                  </span>
                </div>

                <div className="phone-progress-block">
                  <span className="muted" style={{ fontSize: '0.72rem' }}>
                    Today&apos;s Progress
                  </span>
                  <strong>2 of 4 readings</strong>
                  <div className="phone-bar">
                    <div className="phone-bar-fill" />
                  </div>
                </div>

                <div className="phone-avg-card">
                  <span className="muted" style={{ fontSize: '0.7rem' }}>
                    Daily Average
                  </span>
                  <div className="phone-avg-val">
                    <strong>124.0</strong>
                    <span>mg/dL</span>
                  </div>
                  <svg viewBox="0 0 180 42" className="phone-sparkline" aria-hidden="true">
                    <path
                      d="M8 32 L45 24 L85 28 L125 14 L168 18"
                      fill="none"
                      stroke="#4A5D64"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="8" cy="32" r="3" fill="#31464D" />
                    <circle cx="45" cy="24" r="3" fill="#31464D" />
                    <circle cx="85" cy="28" r="3" fill="#31464D" />
                    <circle cx="125" cy="14" r="3" fill="#31464D" />
                    <circle cx="168" cy="18" r="3" fill="#31464D" />
                  </svg>
                </div>

                <div className="phone-tabs">
                  <span>+ Track</span>
                  <span>Reports</span>
                  <span>Progress</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="landing-body">
          {/* Your health, made easier */}
          <section id="features" className="landing-section">
            <div className="section-heading centered-heading">
              <h2>Your health, made easier</h2>
            </div>

            <div className="four-feature-grid">
              <article className="card feature-tile">
                <div className="tile-icon tile-mint" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#31464D" strokeWidth="2">
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <path d="M9 8h6M9 12h6M9 16h4" strokeLinecap="round" />
                  </svg>
                </div>
                <h3>Simple Tracking</h3>
                <p className="muted small">Record up to 4 readings a day.</p>
              </article>

              <article className="card feature-tile">
                <div className="tile-icon tile-ice" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#31464D" strokeWidth="2">
                    <path d="M4 18l5-5 4 3 7-8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M16 8h4v4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3>Know Your Patterns</h3>
                <p className="muted small">Understand changes in your glucose levels.</p>
              </article>

              <article className="card feature-tile">
                <div className="tile-icon tile-cream" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4A5D64" strokeWidth="2">
                    <path d="M7 3h7l5 5v13H7z" />
                    <path d="M14 3v5h5M10 13h6M10 17h4" strokeLinecap="round" />
                  </svg>
                </div>
                <h3>Daily &amp; Monthly Reports</h3>
                <p className="muted small">
                  Review your readings and share them with your healthcare provider.
                </p>
              </article>

              <article className="card feature-tile">
                <div className="tile-icon tile-mint" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#31464D" strokeWidth="2">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
                  </svg>
                </div>
                <h3>Build Healthy Habits</h3>
                <p className="muted small">
                  Stay consistent with gentle reminders and progress tracking.
                </p>
              </article>
            </div>
          </section>

          {/* Every reading matters */}
          <section id="benefits" className="card every-reading-section">
            <h2>Every reading matters</h2>
            <div className="slot-pills-row">
              <span>Morning</span>
              <i aria-hidden="true">•</i>
              <span>After breakfast</span>
              <i aria-hidden="true">•</i>
              <span>After lunch</span>
              <i aria-hidden="true">•</i>
              <span>After dinner</span>
            </div>
            <p className="muted">
              A simple routine to help you understand your glucose throughout the day.
            </p>
          </section>

          {/* Track your journey with Sweety */}
          <section id="about" className="card final-cta-centered">
            <h2>Track your journey with Sweety</h2>
            <p className="muted" style={{ marginBottom: '0.35rem' }}>
              Your readings. Your progress. Your health.
            </p>
            <p style={{ fontWeight: 600, marginBottom: '1rem' }}>
              Start your glucose tracking journey today.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenAuth('register')}
            >
              Create Free Account
            </button>
          </section>
        </div>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner" style={{ textAlign: 'center' }}>
          <p className="muted small" style={{ fontStyle: 'italic' }}>
            Sweety supports personal tracking and general education. It does not replace
            medical advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
