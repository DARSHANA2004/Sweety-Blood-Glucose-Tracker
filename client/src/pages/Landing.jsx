import React from 'react';

export default function Landing({ onOpenAuth }) {
  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <span className="brand-dot" aria-hidden="true" />
            <span className="landing-brand-name">Sweety</span>
            <span className="landing-brand-tag">Blood Glucose Tracker</span>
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

      <main className="landing-main">
        <section className="landing-hero card">
          <div className="hero-content">
            <span className="hero-badge">Daily Diabetes Care Companion</span>
            <h1>Understand your blood glucose, one day at a time.</h1>
            <p className="hero-subtitle">
              Log up to 4 readings daily (mg/dL)—fasting and after meals—and review clear
              daily, month-to-date, and monthly reports.
            </p>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenAuth('register')}
              >
                Create free account
              </button>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => onOpenAuth('login')}
              >
                Log in to dashboard
              </button>
            </div>
          </div>

          <div className="hero-highlight-box">
            <div className="hero-stat-pill">4 daily slots</div>
            <div className="hero-slot-grid">
              <div className="hero-slot-item">
                <strong>Morning (fasting)</strong>
                <span>Before breakfast</span>
              </div>
              <div className="hero-slot-item">
                <strong>After breakfast</strong>
                <span>Post-morning meal</span>
              </div>
              <div className="hero-slot-item">
                <strong>After lunch</strong>
                <span>Midday check</span>
              </div>
              <div className="hero-slot-item">
                <strong>After dinner</strong>
                <span>Evening check</span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="section-heading">
            <h2>Understanding Blood Glucose Levels</h2>
            <p className="muted small">
              Blood glucose (<strong>mg/dL</strong>) measures sugar in your bloodstream;
              tracking around meals reveals daily patterns.
            </p>
          </div>

          <div className="info-grid">
            <article className="card info-card">
              <span className="info-tag">Morning (fasting)</span>
              <h3>70 – 99 mg/dL</h3>
              <p className="muted small">
                Typical general adult reference after at least 8 hours with no food.
              </p>
            </article>

            <article className="card info-card">
              <span className="info-tag">After meals (2 hrs)</span>
              <h3>Under 140 mg/dL</h3>
              <p className="muted small">
                Typical general adult reference after breakfast, lunch, or dinner.
              </p>
            </article>

            <article className="card info-card info-card-cream">
              <span className="info-tag">Sweety Reports</span>
              <h3>Daily &amp; Monthly</h3>
              <p className="muted small">
                Track 4 daily slots, 7-day trends, and highest, lowest &amp; average values.
              </p>
            </article>
          </div>

          <p className="reference-note">
            Note: General educational reference only—not medical advice. Always follow the
            personal target range set by your healthcare provider.
          </p>
        </section>
      </main>
    </div>
  );
}
