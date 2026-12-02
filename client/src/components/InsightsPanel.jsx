import React from 'react';
import { SLOTS } from '../constants';
import { computePersonalInsights } from '../utils/guidance';

export default function InsightsPanel({
  readings = [],
  todayReadings = [],
  todayDate,
  careSettings,
  onOpenSettings,
}) {
  const insights = computePersonalInsights(readings, todayDate, careSettings);
  const recordedSlots = new Set(todayReadings.map((r) => r.slot));
  const nextPendingSlot = SLOTS.find((s) => !recordedSlots.has(s.key));

  return (
    <section className="card" aria-label="Personal insights and reminders">
      <div className="progress-header">
        <div>
          <h2>Personal insights</h2>
          <p className="muted small" style={{ marginBottom: 0 }}>
            Patterns observed across multiple readings (educational only).
          </p>
        </div>
        {onOpenSettings && (
          <button type="button" className="btn btn-secondary btn-small" onClick={onOpenSettings}>
            Customize goals
          </button>
        )}
      </div>

      <ul className="insights-list">
        {insights.map((msg) => (
          <li key={msg}>{msg}</li>
        ))}
      </ul>

      {careSettings?.remindersEnabled && (
        <div className="reminder-strip">
          <strong>Gentle reminder:</strong>{' '}
          {nextPendingSlot
            ? `Your next planned reading is ${nextPendingSlot.label}.`
            : 'All 4 planned checks are complete for today—great consistency!'}
        </div>
      )}
    </section>
  );
}
