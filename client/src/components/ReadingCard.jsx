import React from 'react';

export default function ReadingCard({ reading, showDate = false, onEdit, onDelete }) {
  return (
    <div className="reading-card-row">
      <div className="reading-card-left">
        <span className="reading-card-slot">{reading.slotLabel}</span>
        {showDate && <span className="reading-card-date">{reading.date}</span>}
      </div>
      <div className="reading-card-right">
        <span className="reading-card-value">{reading.value} mg/dL</span>
        {onEdit && (
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => onEdit(reading)}
          >
            Edit
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => onDelete(reading)}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
