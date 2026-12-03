import React, { useMemo, useState } from 'react';
import Header from '../components/Header';
import ReadingCard from '../components/ReadingCard';
import { SLOTS, getTodayLocalDate } from '../constants';

export default function History({
  user,
  readings = [],
  careSettings,
  onEditReading,
  onDeleteReading,
  onSelectReportDate,
  onNavigate,
}) {
  const [filterDate, setFilterDate] = useState('');
  const [filterSlot, setFilterSlot] = useState('all');

  const filtered = useMemo(() => {
    return readings.filter((item) => {
      if (filterDate && item.date !== filterDate) return false;
      if (filterSlot !== 'all' && item.slot !== filterSlot) return false;
      return true;
    });
  }, [readings, filterDate, filterSlot]);

  return (
    <div className="stack-lg">
      <Header
        eyebrow="LOGBOOK"
        title="History"
        subtitle="Browse, filter, edit, or delete any of your recorded glucose readings."
        user={user}
        onOpenProfile={() => onNavigate('profile')}
        rightSlot={
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('add')}>
            + Add reading
          </button>
        }
      />

      <section className="card">
        <div className="filter-bar">
          <div className="field">
            <label htmlFor="history-date-filter">Filter by date</label>
            <input
              id="history-date-filter"
              type="date"
              value={filterDate}
              max={getTodayLocalDate()}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="history-slot-filter">Filter by slot</label>
            <select
              id="history-slot-filter"
              value={filterSlot}
              onChange={(e) => setFilterSlot(e.target.value)}
            >
              <option value="all">All slots</option>
              {SLOTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {(filterDate || filterSlot !== 'all') && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setFilterDate('');
                setFilterSlot('all');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      <section className="card">
        <div className="progress-header">
          <div>
            <h2>Recorded measurements</h2>
            <p className="muted small" style={{ marginBottom: 0 }}>
              Showing {filtered.length} of {readings.length} total reading
              {readings.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>
              {readings.length === 0
                ? 'No readings recorded yet. Start by adding your first glucose reading.'
                : 'No readings match your current filter.'}
            </p>
          </div>
        ) : (
          <div className="stack">
            {filtered.map((reading) => (
              <div key={reading.id} className="stack" style={{ gap: '0.35rem' }}>
                <ReadingCard
                  reading={reading}
                  showDate
                  careSettings={careSettings}
                  onEdit={onEditReading}
                  onDelete={onDeleteReading}
                />
                <div style={{ paddingLeft: '0.25rem' }}>
                  <button
                    type="button"
                    className="link-btn small"
                    onClick={() => onSelectReportDate(reading.date)}
                  >
                    Open daily report for {reading.date} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
