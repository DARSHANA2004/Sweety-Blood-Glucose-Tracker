import React from 'react';
import { SLOTS } from '../constants';
import { getReadingStatus } from '../utils/guidance';

function getEncouragingCopy(recordedCount) {
  if (recordedCount === 0) {
    return "Ready when you are. Start with your next scheduled reading whenever it's time.";
  }
  if (recordedCount < 4) {
    return `You're building a healthy habit. You've recorded ${recordedCount} of your planned readings today—continue with your next scheduled check.`;
  }
  return 'All 4 planned readings recorded today. Great consistency—your daily summary is complete.';
}

export default function ReadingProgress({
  readings = [],
  careSettings,
  onQuickAddSlot,
  onEdit,
  onDelete,
}) {
  const readingBySlot = new Map(readings.map((r) => [r.slot, r]));
  const recordedCount = readingBySlot.size;
  const percentage = Math.round((recordedCount / SLOTS.length) * 100);

  return (
    <section className="card" aria-label="Today's reading timeline">
      <div className="progress-header">
        <div>
          <h2>Today&apos;s progress</h2>
          <p className="muted small" style={{ marginBottom: 0 }}>
            {getEncouragingCopy(recordedCount)}
          </p>
        </div>
        <span className="progress-badge">{recordedCount} of 4 recorded</span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={recordedCount}
        aria-valuemin={0}
        aria-valuemax={4}
      >
        <div className="progress-fill" style={{ width: `${percentage}%` }} />
      </div>

      <div className="slots-timeline">
        {SLOTS.map((slot) => {
          const entry = readingBySlot.get(slot.key);
          const statusInfo = entry ? getReadingStatus(entry, careSettings) : null;

          return (
            <div
              key={slot.key}
              className={`slot-card ${entry ? 'recorded' : 'pending'}`}
            >
              <div className="slot-meta">
                <span className="slot-title">{slot.label}</span>
                <span className={`slot-status ${entry ? 'recorded' : 'pending'}`}>
                  {entry ? statusInfo.label : 'Planned check'}
                </span>
              </div>

              {entry ? (
                <div className="slot-reading-right">
                  <span className="slot-value">{entry.value} mg/dL</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => onEdit(entry)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => onDelete(entry)}
                  >
                    Delete
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-soft btn-small"
                  onClick={() => onQuickAddSlot(slot.key)}
                >
                  + Record
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
