import React from 'react';
import Header from '../components/Header';
import GlucoseSummary from '../components/GlucoseSummary';
import ReadingProgress from '../components/ReadingProgress';
import WeeklyChart from '../components/WeeklyChart';
import { formatAverage, formatLongDate, getGreeting } from '../constants';

export default function Home({
  user,
  todayDate,
  todayReports,
  allReadings,
  onOpenQuickAdd,
  onEditReading,
  onDeleteReading,
  onNavigate,
}) {
  const daily = todayReports?.daily;
  const monthToDate = todayReports?.monthToDate;
  const monthly = todayReports?.monthly;
  const greeting = getGreeting();

  return (
    <div className="stack-lg">
      {/* 1. Welcome header */}
      <Header
        eyebrow={formatLongDate(todayDate)}
        title={`${greeting}, ${user?.name || 'there'}!`}
        subtitle="Keep track of your readings and take care of your health."
        user={user}
        onOpenProfile={() => onNavigate('profile')}
      />

      {/* 2. Today's glucose summary */}
      <GlucoseSummary dailyReport={daily} />

      {/* 3. Quick add reading */}
      <section className="card quick-add-banner">
        <div>
          <h2>Record a reading</h2>
          <p>Add your blood glucose measurement for today or an earlier date.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onOpenQuickAdd('morning')}
        >
          + Record a reading
        </button>
      </section>

      {/* 4. Today's reading timeline (4-slot progress tracker) */}
      <ReadingProgress
        readings={daily?.readings || []}
        onQuickAddSlot={(slotKey) => onOpenQuickAdd(slotKey)}
        onEdit={onEditReading}
        onDelete={onDeleteReading}
      />

      {/* 5. Weekly glucose chart & 6. Monthly report preview */}
      <div className="home-lower-grid">
        <WeeklyChart readings={allReadings} endDate={todayDate} />

        <section className="card monthly-preview-card">
          <div>
            <div className="progress-header" style={{ marginBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Monthly report preview</h2>
              <span className="date-pill">{monthly?.label || 'Previous month'}</span>
            </div>
            <p className="muted small">
              Compare your previous full month and this month-to-date progress.
            </p>

            <div className="preview-metrics">
              <div className="mini-stat">
                <span>Previous month avg</span>
                <strong>
                  {monthly?.count ? `${formatAverage(monthly.average)} mg/dL` : 'No readings'}
                </strong>
              </div>
              <div className="mini-stat">
                <span>Month-to-date avg</span>
                <strong>
                  {monthToDate?.count
                    ? `${formatAverage(monthToDate.average)} mg/dL`
                    : 'No readings'}
                </strong>
              </div>
              <div className="mini-stat">
                <span>Prev. month readings</span>
                <strong>{monthly?.count ?? 0}</strong>
              </div>
              <div className="mini-stat">
                <span>MTD readings</span>
                <strong>{monthToDate?.count ?? 0}</strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-soft"
            onClick={() => onNavigate('reports')}
          >
            View full reports →
          </button>
        </section>
      </div>
    </div>
  );
}
