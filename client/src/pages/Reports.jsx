import React, { Suspense, lazy } from 'react';
import Header from '../components/Header';
import ReadingCard from '../components/ReadingCard';
import { formatAverage, getTodayLocalDate } from '../constants';

// Recharts is ~430 kB, so it is only pulled in when Reports is actually opened
// rather than sitting in the bundle every visitor downloads up front.
const MonthTrendChart = lazy(() => import('../components/MonthTrendChart'));

function ReportSummaryCard({ title, report, emptyMessage }) {
  const hasData = report && report.count > 0;

  return (
    <div className="card">
      <div className="report-head">
        <h3>{title}</h3>
        <span className="date-pill">{report?.label || '—'}</span>
      </div>

      {!hasData ? (
        <div className="empty-state">
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-label">Highest</span>
            <span className="stat-value">{report.highest} mg/dL</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Lowest</span>
            <span className="stat-value">{report.lowest} mg/dL</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Average</span>
            <span className="stat-value">{formatAverage(report.average)} mg/dL</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Readings</span>
            <span className="stat-value">{report.count}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Reports({
  user,
  selectedDate,
  onChangeDate,
  reports,
  readings,
  loading,
  careSettings,
  onEditReading,
  onDeleteReading,
  onNavigate,
}) {
  const daily = reports?.daily;
  const monthToDate = reports?.monthToDate;
  const monthly = reports?.monthly;

  return (
    <div className="stack-lg">
      <Header
        eyebrow="ANALYTICS"
        title="Reports"
        subtitle="Inspect daily, month-to-date, and previous month glucose statistics."
        user={user}
        onOpenProfile={() => onNavigate('profile')}
        rightSlot={
          <div className="button-row" style={{ alignItems: 'center' }}>
            <input
              aria-label="Report date"
              type="date"
              value={selectedDate}
              max={getTodayLocalDate()}
              onChange={(e) => e.target.value && onChangeDate(e.target.value)}
              style={{ width: 'auto' }}
            />
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => onChangeDate(getTodayLocalDate())}
            >
              Today
            </button>
          </div>
        }
      />

      {loading && !reports ? (
        <div className="card">
          <p className="muted">Loading reports...</p>
        </div>
      ) : (
        <>
          <div className="reports-grid">
            <ReportSummaryCard
              title="Daily"
              report={daily}
              emptyMessage="No readings recorded for this date."
            />
            <ReportSummaryCard
              title="Month-to-date"
              report={monthToDate}
              emptyMessage="No readings recorded in this month up to the selected date."
            />
            <ReportSummaryCard
              title="Monthly (Previous)"
              report={monthly}
              emptyMessage="No readings recorded during the previous month."
            />
          </div>

          <Suspense
            fallback={
              <div className="card">
                <p className="muted">Loading chart...</p>
              </div>
            }
          >
            <MonthTrendChart
              readings={readings}
              selectedDate={selectedDate}
              careSettings={careSettings}
            />
          </Suspense>

          <section className="card">
            <div className="progress-header">
              <div>
                <h2>Readings for {daily?.label || selectedDate}</h2>
                <p className="muted small" style={{ marginBottom: 0 }}>
                  {daily?.count
                    ? `${daily.count} of 4 daily slots recorded`
                    : 'No readings recorded for this date.'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-small"
                onClick={() => onNavigate('add')}
              >
                + Add reading
              </button>
            </div>

            {!daily || daily.readings.length === 0 ? (
              <div className="empty-state">
                <p>
                  No readings found for {daily?.label || selectedDate}. Add a reading to see it listed here with its slot.
                </p>
              </div>
            ) : (
              <div className="stack">
                {daily.readings.map((reading) => (
                  <ReadingCard
                    key={reading.id}
                    reading={reading}
                    careSettings={careSettings}
                    onEdit={onEditReading}
                    onDelete={onDeleteReading}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
