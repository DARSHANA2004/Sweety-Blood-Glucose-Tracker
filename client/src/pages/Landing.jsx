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
              className="btn btn-secondary"
              onClick={() => onOpenAuth('login')}
            >
              Log in
            </button>
            <button
              type="button"
              className="btn btn-primary"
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
              Sweety helps you log up to 4 blood glucose readings each day—fasting and
              after meals—and turn them into clear daily, month-to-date, and monthly
              reports.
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
            <ul className="hero-slot-list">
              <li>
                <strong>Morning (fasting)</strong>
                <span>Before breakfast</span>
              </li>
              <li>
                <strong>After breakfast</strong>
                <span>Post-morning meal</span>
              </li>
              <li>
                <strong>After lunch</strong>
                <span>Midday check</span>
              </li>
              <li>
                <strong>After dinner</strong>
                <span>Evening check</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="landing-section">
          <div className="section-heading">
            <h2>Understanding Blood Glucose Levels</h2>
            <p className="muted">
              Blood glucose (measured in <strong>mg/dL</strong>) shows how much sugar is in
              your bloodstream at a given time. Checking consistently around meals helps you
              and your doctor see daily patterns.
            </p>
          </div>

          <div className="info-grid">
            <article className="card info-card">
              <span className="info-tag">Morning (fasting)</span>
              <h3>70 – 99 mg/dL</h3>
              <p className="muted small">
                Typical general reference for an adult fasting blood glucose check taken
                after at least 8 hours with no food.
              </p>
            </article>

            <article className="card info-card">
              <span className="info-tag">After meals (2 hours)</span>
              <h3>Under 140 mg/dL</h3>
              <p className="muted small">
                Typical general reference for post-meal readings such as After breakfast,
                After lunch, and After dinner.
              </p>
            </article>

            <article className="card info-card info-card-cream">
              <span className="info-tag">Why track 4 slots?</span>
              <h3>Spot daily patterns</h3>
              <p className="muted small">
                Comparing fasting levels against post-meal values highlights how meals,
                activity, and medication shape your day.
              </p>
            </article>
          </div>

          <p className="reference-note">
            Note: These numbers are general educational reference values only—not medical
            advice. Individual glucose targets vary; always follow the target range
            recommended by your healthcare provider.
          </p>
        </section>

        <section className="landing-section">
          <div className="section-heading">
            <h2>What you get inside your Sweety dashboard</h2>
          </div>

          <div className="info-grid">
            <div className="card">
              <h3>Daily Progress Tracker</h3>
              <p className="muted small">
                See which of your 4 daily reading slots are recorded or pending, and edit or
                update entries anytime.
              </p>
            </div>
            <div className="card">
              <h3>Daily &amp; Monthly Reports</h3>
              <p className="muted small">
                Review highest, lowest, average (rounded to 1 decimal), and reading counts
                for today, month-to-date, and the previous month.
              </p>
            </div>
            <div className="card">
              <h3>7-Day Trend &amp; History</h3>
              <p className="muted small">
                Visualize your 7-day average curve and filter your complete reading history
                by date or meal slot.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
