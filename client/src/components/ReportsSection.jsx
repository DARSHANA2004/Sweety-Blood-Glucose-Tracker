import React from 'react';
import { formatAverage } from '../constants';

function ReportCard({ title, subtitle, report, emptyMessage }) {
  const hasData = report && report.count > 0;

  return (
    <div className="card report-card">
      <div className="report-head">
        <h3>{title}</h3>
        <span className="date-pill">{report?.label || subtitle}</span>
      </div>

      {!hasData ? (
        <div className="empty-state">
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-label">Highest</span>
            <strong className="stat-value">{report.highest} mg/dl</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Lowest</span>
            <strong className="stat-value">{report.lowest} mg/dl</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Average</span>
            <strong className="stat-value">{formatAverage(report.average)} mg/dl</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Readings</span>
            <strong className="stat-value">{report.count}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ReportsSection({
  reports,
  loading,
  editingId,
  onEdit,
  onDelete,
}) {
  if (loading && !reports) {
    return (
      <div className="card">
        <p className="muted">Loading reports...</p>
      </div>
    );
  }

  const daily = reports?.daily;
  const monthToDate = reports?.monthToDate;
  const monthly = reports?.monthly;

  return (
    <div className="stack-lg">
      <div className="reports-grid">
        <ReportCard
          title="Daily"
          report={daily}
          emptyMessage="No readings recorded for this day yet."
        />
        <ReportCard
          title="Month-to-date"
          report={monthToDate}
          emptyMessage="No readings recorded in this month up to the selected date."
        />
        <ReportCard
          title="Monthly (Previous)"
          report={monthly}
          emptyMessage="No readings recorded during the previous month."
        />
      </div>

      <section className="card">
        <div className="card-header row-between">
          <div>
            <h2>Readings for {daily?.label || 'selected date'}</h2>
            <p className="muted small">
              {daily?.count
                ? `${daily.count} of 4 daily slots recorded`
                : 'Log up to 4 readings for this date.'}
            </p>
          </div>
        </div>

        {!daily || daily.readings.length === 0 ? (
          <div className="empty-state">
            <p>
              No readings found for {daily?.label || 'this date'}. Add a reading using the form to see it here.
            </p>
          </div>
        ) : (
          <ul className="readings-list">
            {daily.readings.map((reading) => (
              <li
                key={reading.id}
                className={`reading-item ${editingId === reading.id ? 'editing' : ''}`}
              >
                <div className="reading-info">
                  <span className="slot-name">{reading.slotLabel}</span>
                  <span className="reading-value">{reading.value} mg/dl</span>
                </div>
                <div className="reading-actions">
                  <button
                    type="button"
                    className="btn btn-small btn-secondary"
                    onClick={() => onEdit(reading)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-small btn-danger"
                    onClick={() => onDelete(reading)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
