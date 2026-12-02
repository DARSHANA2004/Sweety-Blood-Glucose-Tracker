import React, { useEffect, useState } from 'react';
import { SLOTS, getTodayLocalDate, validateReadingClient } from '../constants';

export default function ReadingForm({
  initialDate,
  initialSlot = 'morning',
  editingReading,
  onCancel,
  onSave,
}) {
  const today = getTodayLocalDate();
  const [date, setDate] = useState(initialDate || today);
  const [slot, setSlot] = useState(initialSlot);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingReading) {
      setDate(editingReading.date);
      setSlot(editingReading.slot);
      setValue(String(editingReading.value));
      setError('');
    } else {
      setDate(initialDate || getTodayLocalDate());
      setSlot(initialSlot || 'morning');
      setValue('');
      setError('');
    }
  }, [editingReading, initialDate, initialSlot]);

  function handleDateChange(nextDate) {
    setDate(nextDate);
    const currentToday = getTodayLocalDate();
    if (!nextDate) {
      setError('Please select a valid date.');
      return;
    }
    if (nextDate > currentToday) {
      setError('Date cannot be in the future.');
      return;
    }
    if (!editingReading && nextDate < currentToday) {
      setError('You can only choose the present date.');
      return;
    }
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const currentToday = getTodayLocalDate();
    if (!editingReading && date && date < currentToday) {
      setError('You can only choose the present date.');
      return;
    }

    const clientError = validateReadingClient({ date, slot, value });
    if (clientError) {
      setError(clientError);
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        id: editingReading?.id,
        date,
        slot,
        value: Number(String(value).trim()),
      });
      if (!editingReading) {
        setValue('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="stack">
      <div>
        <h2 style={{ marginBottom: '0.2rem' }}>
          {editingReading ? 'Edit glucose reading' : 'Record a reading'}
        </h2>
        <p className="muted small" style={{ marginBottom: 0 }}>
          {editingReading
            ? `Updating reading for ${editingReading.date}.`
            : 'Add your blood glucose measurement for today (up to 4 readings per day, 40–600 mg/dl).'}
        </p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="stack">
        <div className="field">
          <label htmlFor="reading-date">Date</label>
          <input
            id="reading-date"
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
          />
          {!editingReading && (
            <span className="muted small">
              New readings can only be added for today&apos;s date ({today}).
            </span>
          )}
        </div>

        <div className="field">
          <label>Time slot</label>
          <div className="slot-selector-grid" role="radiogroup" aria-label="Time slot">
            {SLOTS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={slot === item.key}
                className={`slot-option-btn ${slot === item.key ? 'selected' : ''}`}
                onClick={() => {
                  setSlot(item.key);
                  if (error && error !== 'You can only choose the present date.') {
                    setError('');
                  }
                }}
              >
                <span className="slot-option-title">{item.label}</span>
                <span className="slot-option-hint">{item.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="reading-value">Glucose value (mg/dl)</label>
          <div className="input-with-unit">
            <input
              id="reading-value"
              type="text"
              inputMode="numeric"
              placeholder="e.g. 115"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error && error !== 'You can only choose the present date.') {
                  setError('');
                }
              }}
            />
            <span className="unit-suffix">mg/dl</span>
          </div>
        </div>

        <div className="button-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Saving...'
              : editingReading
              ? 'Save changes'
              : 'Save reading'}
          </button>
          {onCancel && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
