import React from 'react';

const BENEFITS = [
  {
    title: 'Understand blood glucose patterns',
    description:
      'See how glucose levels change before and after meals, and identify recurring patterns over days and weeks.',
  },
  {
    title: 'Understand the effect of meals',
    description:
      'Compare readings around breakfast, lunch, and dinner to understand how meals may affect glucose levels.',
  },
  {
    title: 'Make doctor visits more productive',
    description:
      'Daily and monthly reports help you discuss your glucose history with your healthcare provider instead of relying on memory.',
  },
  {
    title: 'Build a consistent monitoring habit',
    description:
      'Four clearly defined daily slots remind you when to record readings and help you follow your prescribed routine.',
  },
  {
    title: 'Recognise recurring high or low readings',
    description:
      'Reports help you notice repeated high or low patterns that may need attention from your healthcare provider.',
  },
  {
    title: 'Feel more confident in self-management',
    description:
      'Having organised records helps you understand your own data, spot missing checks, and participate actively in your care.',
  },
];

const DAILY_SLOTS = [
  {
    title: 'Morning – Fasting',
    description: 'Understand your glucose after a night without food.',
  },
  {
    title: 'After breakfast',
    description: 'See how your morning meal may affect your glucose.',
  },
  {
    title: 'After lunch',
    description: 'Compare your midday readings over time.',
  },
  {
    title: 'After dinner',
    description: 'Review evening glucose patterns with your daily report.',
  },
];

const FAQS = [
  {
    q: 'Why does Sweety focus on 4 daily slots?',
    a: 'Tracking Morning (fasting), After breakfast, After lunch, and After dinner keeps daily logging focused and structured around meals without overwhelming you.',
  },
  {
    q: 'What if I miss one of my planned checks?',
    a: 'There is no penalty or failure message. You can simply continue with your next scheduled reading and review your consistency over time.',
  },
  {
    q: 'Are the glucose targets shown on Sweety right for everyone?',
    a: 'The ranges shown (such as 80–130 mg/dL before meals and below 180 mg/dL after meals) are general adult diabetes reference targets. Your healthcare provider may set different personal targets for you.',
  },
  {
    q: 'Can anyone else see my readings?',
    a: 'No. Your readings are private to your signed-in account and are never shared unless you choose to export or discuss your reports with your doctor.',
  },
];

export default function Landing({ onOpenAuth }) {
  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <span className="brand-dot" aria-hidden="true" />
            <div>
              <span className="landing-brand-name">Sweety</span>
              <span className="landing-brand-tag">Your Blood Glucose Companion</span>
            </div>
          </div>

          <nav className="landing-links" aria-label="Page sections">
            <a href="#features">Features</a>
            <a href="#benefits">Benefits</a>
            <a href="#guidance">Guidance</a>
            <a href="#faq">FAQ</a>
          </nav>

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
        {/* Hero + Dashboard Preview */}
        <section className="landing-hero card">
          <div className="hero-content">
            <span className="hero-badge">Daily Care • Every reading brings you closer to understanding your health</span>
            <h1>Small checks. Better understanding. Healthier habits.</h1>
            <p className="hero-subtitle">
              Take control of your daily glucose tracking with a calm, structured companion
              to record up to 4 readings a day, discover patterns, and share organized
              reports with your healthcare provider.
            </p>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenAuth('register')}
              >
                Get started
              </button>
              <a href="#features" className="btn btn-soft">
                Explore features
              </a>
            </div>
          </div>

          <div className="hero-preview-card" aria-label="Sample dashboard preview">
            <div className="preview-top-row">
              <div>
                <span className="preview-eyebrow">SAMPLE DASHBOARD PREVIEW</span>
                <div className="preview-avg">
                  <strong>124.0</strong> <span>mg/dL daily avg</span>
                </div>
              </div>
              <span className="progress-badge">2 of 4 recorded</span>
            </div>

            <div className="preview-habit-note">
              You&apos;re building a healthy habit. Keep going at your next scheduled check.
            </div>

            <div className="hero-slot-grid">
              <div className="hero-slot-item recorded">
                <strong>Morning (fasting)</strong>
                <span>104 mg/dL • Recorded</span>
              </div>
              <div className="hero-slot-item recorded">
                <strong>After breakfast</strong>
                <span>144 mg/dL • Recorded</span>
              </div>
              <div className="hero-slot-item">
                <strong>After lunch</strong>
                <span>Pending check</span>
              </div>
              <div className="hero-slot-item">
                <strong>After dinner</strong>
                <span>Pending check</span>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="landing-section">
          <div className="section-heading">
            <h2>Why regular glucose tracking matters</h2>
            <p className="muted">
              Sweety helps turn daily numbers into meaningful awareness for you and your
              care team.
            </p>
          </div>

          <div className="info-grid">
            {BENEFITS.map((item) => (
              <article key={item.title} className="card info-card">
                <h3>{item.title}</h3>
                <p className="muted small">{item.description}</p>
              </article>
            ))}
          </div>

          <p className="reference-note">
            Regular monitoring is most useful when it follows a healthcare provider&apos;s
            recommended plan. More measurements are not automatically better for every
            patient.
          </p>
        </section>

        {/* Why track your glucose? (4 Daily Reading Slots) */}
        <section id="features" className="landing-section">
          <div className="section-heading">
            <h2>Why track your glucose across 4 daily moments?</h2>
            <p className="muted">
              Each time slot tells a different part of your day so you can compare fasting
              and post-meal patterns.
            </p>
          </div>

          <div className="slots-info-grid">
            {DAILY_SLOTS.map((slot) => (
              <div key={slot.title} className="card slot-explain-card">
                <span className="info-tag">Daily slot</span>
                <h3>{slot.title}</h3>
                <p className="muted small">{slot.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Your progress matters (Reports & Insights) */}
        <section className="landing-section card progress-matters-card">
          <div className="section-heading">
            <span className="hero-badge" style={{ marginBottom: '0.35rem' }}>
              Your progress matters
            </span>
            <h2>Every reading tells a story.</h2>
            <p className="muted">
              Your glucose numbers are more than measurements. They are information that
              helps you understand daily patterns, recognise changes, and have more informed
              conversations with your healthcare provider.
            </p>
          </div>

          <div className="info-grid">
            <div className="mini-feature-box">
              <strong>Track your journey</strong>
              <p className="muted small">
                Keep your daily readings organised in one private logbook instead of
                handwritten diaries.
              </p>
            </div>
            <div className="mini-feature-box">
              <strong>Understand your trends</strong>
              <p className="muted small">
                Compare Daily, Month-to-date, and Previous Month averages, highs, lows, and
                7-day trends.
              </p>
            </div>
            <div className="mini-feature-box">
              <strong>Stay consistent</strong>
              <p className="muted small">
                Follow your weekly consistency calendar, personal goals, and gentle
                multi-day pattern insights.
              </p>
            </div>
          </div>
        </section>

        {/* High / Low Glucose Guidance */}
        <section id="guidance" className="landing-section">
          <div className="section-heading">
            <h2>When your readings need attention</h2>
            <p className="muted">
              Sweety helps explain what a reading category means and reminds you when to
              recheck or seek medical guidance—without diagnosing or changing medication.
            </p>
          </div>

          <div className="card targets-table-card">
            <h3 style={{ marginBottom: '0.65rem' }}>
              General diabetes target reference (nonpregnant adults)
            </h3>
            <div className="targets-grid">
              <div className="target-pill-box">
                <span className="muted small">Before meals (fasting)</span>
                <strong>80 – 130 mg/dL</strong>
              </div>
              <div className="target-pill-box">
                <span className="muted small">1–2 hours after starting a meal</span>
                <strong>Below 180 mg/dL</strong>
              </div>
              <div className="target-pill-box">
                <span className="muted small">Low glucose threshold</span>
                <strong>Below 70 mg/dL</strong>
              </div>
            </div>
          </div>

          <div className="info-grid">
            <article className="card guidance-card guidance-low">
              <span className="info-tag">Low</span>
              <h3>Below 70 mg/dL</h3>
              <p className="muted small">
                Follow your low-glucose treatment plan (such as the 15–15 rule: 15g
                fast-acting carbs, wait 15 minutes, and recheck).
              </p>
            </article>

            <article className="card guidance-card guidance-target">
              <span className="info-tag">In target</span>
              <h3>Personal range</h3>
              <p className="muted small">
                Your reading is within your configured target range. Continue following your
                care plan and regular checks.
              </p>
            </article>

            <article className="card guidance-card guidance-high">
              <span className="info-tag">High</span>
              <h3>Above target</h3>
              <p className="muted small">
                One reading does not tell the whole story. Wash &amp; dry hands to recheck
                if unexpected, review patterns, and follow your care plan.
              </p>
            </article>
          </div>

          <p className="reference-note">
            These are general educational categories. Your personal glucose targets may
            differ based on age, medication, pregnancy, and health conditions. Sweety does
            not replace medical advice.
          </p>
        </section>

        {/* FAQ */}
        <section id="faq" className="landing-section">
          <div className="section-heading">
            <h2>Frequently asked questions</h2>
          </div>

          <div className="faq-grid">
            {FAQS.map((item) => (
              <article key={item.q} className="card faq-card">
                <h3>{item.q}</h3>
                <p className="muted small">{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="card final-cta-card">
          <div>
            <h2>Start your glucose tracking journey</h2>
            <p className="muted">
              Sweety — Every reading brings you closer to understanding your health.
            </p>
          </div>
          <div className="button-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenAuth('register')}
            >
              Sign up free
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onOpenAuth('login')}
            >
              Log in
            </button>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <p className="muted small">
            <strong>Educational Disclaimer:</strong> Sweety provides personal tracking and
            general diabetes education only. It does not diagnose conditions, calculate
            insulin doses, or replace advice from a qualified healthcare professional.
          </p>
          <p className="muted small">
            <strong>Privacy:</strong> Your blood glucose entries are isolated to your
            authenticated account and stored securely with hashed passwords.
          </p>
        </div>
      </footer>
    </div>
  );
}
