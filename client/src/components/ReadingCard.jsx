import React from 'react';
import { getReadingStatus } from '../utils/guidance';

export default function ReadingCard({
  reading,
  showDate = false,
  careSettings,
  onEdit,
  onDelete,
}) {
  const statusInfo = careSettings ? getReadingStatus(reading, careSettings) : null;

  return (
    <div className="reading-card-row">
      <div className="reading-card-left">
        <span className="reading-card-slot">{reading.slotLabel}</span>
        <span className="reading-card-date">
          {showDate ? reading.date : ''}
          {showDate && statusInfo ? ' • ' : ''}
          {statusInfo ? statusInfo.label : ''}
        </span>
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
