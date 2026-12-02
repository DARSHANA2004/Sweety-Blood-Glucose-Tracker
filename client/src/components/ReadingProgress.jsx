import React from 'react';
import { SLOTS } from '../constants';

export default function ReadingProgress({
  readings = [],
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
            Track all 4 daily measurement slots.
          </p>
        </div>
        <span className="progress-badge">{recordedCount} of 4 recorded</span>
      </div>

      <div className="progress-track" role="progressbar" aria-valuenow={recordedCount} aria-valuemin={0} aria-valuemax={4}>
        <div className="progress-fill" style={{ width: `${percentage}%` }} />
      </div>

      <div className="slots-timeline">
        {SLOTS.map((slot) => {
          const entry = readingBySlot.get(slot.key);
          return (
            <div
              key={slot.key}
              className={`slot-card ${entry ? 'recorded' : 'pending'}`}
            >
              <div className="slot-meta">
                <span className="slot-title">{slot.label}</span>
                <span className={`slot-status ${entry ? 'recorded' : 'pending'}`}>
                  {entry ? 'Recorded' : 'Pending'}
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
