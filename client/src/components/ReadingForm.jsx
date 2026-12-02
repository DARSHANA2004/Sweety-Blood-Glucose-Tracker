import React, { useEffect, useState } from 'react';
import { SLOTS, validateReadingClient } from '../constants';

export default function ReadingForm({
  selectedDate,
  editingReading,
  onCancelEdit,
  onSave,
}) {
  const [date, setDate] = useState(selectedDate);
  const [slot, setSlot] = useState('morning');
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
      setDate(selectedDate);
    }
  }, [editingReading, selectedDate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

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
    <section className="card">
      <div className="card-header">
        <h2>{editingReading ? 'Edit reading' : 'Add glucose reading'}</h2>
        <p className="muted small">Up to 4 readings per day (40–600 mg/dl).</p>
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
            onChange={(e) => {
              setDate(e.target.value);
              if (error) setError('');
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="reading-slot">Time slot</label>
          <select
            id="reading-slot"
            value={slot}
            onChange={(e) => {
              setSlot(e.target.value);
              if (error) setError('');
            }}
          >
            {SLOTS.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="reading-value">Glucose value (mg/dl)</label>
          <div className="input-with-unit">
            <input
              id="reading-value"
              type="text"
              inputMode="numeric"
              placeholder="e.g. 118"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError('');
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
              : 'Add reading'}
          </button>
          {editingReading && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
