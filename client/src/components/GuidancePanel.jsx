import React, { useState } from 'react';
import { getReadingStatus } from '../utils/guidance';

export default function GuidancePanel({ latestReading, careSettings, onOpenSettings }) {
  const [showUrgentSigns, setShowUrgentSigns] = useState(false);

  if (!latestReading) {
    return null;
  }

  const classification = getReadingStatus(latestReading, careSettings);

  if (classification.status === 'low') {
    return (
      <section className="card guidance-panel guidance-low" aria-label="Low glucose guidance">
        <div className="progress-header" style={{ marginBottom: '0.5rem' }}>
          <div>
            <span className="info-tag">Low glucose • {latestReading.value} mg/dL</span>
            <h2 style={{ marginTop: '0.35rem', marginBottom: '0.2rem' }}>
              Your glucose is low (below 70 mg/dL)
            </h2>
          </div>
        </div>
        <p className="muted small">
          Blood glucose below 70 mg/dL is considered low and should be treated promptly.
        </p>

        <div className="guidance-list-box">
          <strong>The 15–15 rule</strong>
          <ul>
            <li>
              Take 15 grams of fast-acting carbohydrate (such as glucose tablets or about
              120 mL of fruit juice).
            </li>
            <li>Wait 15 minutes, then check your glucose again.</li>
            <li>If it is still below 70 mg/dL, repeat the treatment.</li>
            <li>Follow your clinician&apos;s instructions if your plan uses a different approach.</li>
          </ul>
        </div>

        <p className="muted small" style={{ marginBottom: 0 }}>
          <strong>Safety note:</strong> If someone is unconscious, having a seizure, or
          unable to swallow safely, do not give food or drink by mouth. Use prescribed
          glucagon if available and trained, and call emergency services.
        </p>
      </section>
    );
  }

  if (classification.status === 'high') {
    return (
      <section className="card guidance-panel guidance-high" aria-label="Above target guidance">
        <div className="progress-header" style={{ marginBottom: '0.45rem' }}>
          <div>
            <span className="info-tag">
              Above target • {latestReading.value} mg/dL ({latestReading.slotLabel})
            </span>
            <h2 style={{ marginTop: '0.35rem', marginBottom: '0.2rem' }}>
              Your reading is above your target range
            </h2>
          </div>
          {onOpenSettings && (
            <button type="button" className="btn btn-secondary btn-small" onClick={onOpenSettings}>
              Target settings
            </button>
          )}
        </div>
        <p className="muted small">
          This reading is higher than your configured target ({classification.maxTarget}{' '}
          mg/dL). One reading does not tell the whole story.
        </p>

        <div className="guidance-list-box">
          <strong>What you can do</strong>
          <ul>
            <li>Wash and dry your hands, then repeat the test if the result is unexpected.</li>
            <li>Record the reading and when you measured it.</li>
            <li>Follow your healthcare provider&apos;s high-glucose or sick-day plan.</li>
            <li>Drink water if you are able and have not been advised to restrict fluids.</li>
            <li>
              Review whether this pattern has occurred repeatedly; do not change or take
              extra diabetes medication unless your prescribed plan tells you to.
            </li>
            {latestReading.value >= 240 && (
              <li>
                At 240 mg/dL or higher—especially during illness or with type 1 diabetes—check
                ketones per your care plan. If ketones are present, avoid exercise and seek
                medical advice.
              </li>
            )}
          </ul>
        </div>

        <div className="urgent-toggle-row">
          <button
            type="button"
            className="link-btn small"
            onClick={() => setShowUrgentSigns((prev) => !prev)}
          >
            {showUrgentSigns
              ? 'Hide urgent warning signs'
              : 'Feeling unwell? Check urgent warning signs →'}
          </button>
        </div>

        {showUrgentSigns && (
          <div className="urgent-box">
            <strong>Seek urgent medical help if high glucose occurs with symptoms such as:</strong>
            <ul>
              <li>Vomiting or stomach pain</li>
              <li>Rapid or difficult breathing</li>
              <li>Fruity-smelling breath</li>
              <li>Severe drowsiness or confusion</li>
              <li>High ketone levels</li>
            </ul>
            <p className="small muted" style={{ marginBottom: 0 }}>
              These can be warning signs of diabetic ketoacidosis, a medical emergency.
            </p>
          </div>
        )}
      </section>
    );
  }

  return null;
}
