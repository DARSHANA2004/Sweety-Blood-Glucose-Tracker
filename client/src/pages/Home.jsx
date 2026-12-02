import React from 'react';
import Header from '../components/Header';
import GlucoseSummary from '../components/GlucoseSummary';
import GuidancePanel from '../components/GuidancePanel';
import ReadingProgress from '../components/ReadingProgress';
import ReadingCard from '../components/ReadingCard';
import WeeklyChart from '../components/WeeklyChart';
import ConsistencyCalendar from '../components/ConsistencyCalendar';
import InsightsPanel from '../components/InsightsPanel';
import { formatAverage, formatLongDate, getGreeting } from '../constants';

export default function Home({
  user,
  todayDate,
  todayReports,
  allReadings,
  careSettings,
  activeGuidanceReading,
  onOpenQuickAdd,
  onEditReading,
  onDeleteReading,
  onSeedDemo,
  onNavigate,
}) {
  const daily = todayReports?.daily;
  const monthToDate = todayReports?.monthToDate;
  const monthly = todayReports?.monthly;
  const greeting = getGreeting();

  const todayReadings = daily?.readings || [];
  const latestToday =
    activeGuidanceReading ||
    (todayReadings.length > 0 ? todayReadings[todayReadings.length - 1] : null);

  const previousReadings = allReadings
    .filter((r) => r.date < todayDate)
    .slice(0, 6);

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

      {/* Actionable Low / Above-Target Guidance (when applicable) */}
      <GuidancePanel
        latestReading={latestToday}
        careSettings={careSettings}
        onOpenSettings={() => onNavigate('profile')}
      />

      {/* 3. Quick add reading */}
      <section className="card quick-add-banner">
        <div>
          <h2>Record a reading</h2>
          <p>Add today&apos;s blood glucose measurement (up to 4 slots per day).</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onOpenQuickAdd('morning')}
        >
          + Record a reading
        </button>
      </section>

      {/* 4. Today's reading timeline (encouraging 4-slot progress tracker) */}
      <ReadingProgress
        readings={todayReadings}
        careSettings={careSettings}
        onQuickAddSlot={(slotKey) => onOpenQuickAdd(slotKey)}
        onEdit={onEditReading}
        onDelete={onDeleteReading}
      />

      {/* 5. Insights & Consistency Calendar */}
      <div className="home-lower-grid">
        <InsightsPanel
          readings={allReadings}
          todayReadings={todayReadings}
          todayDate={todayDate}
          careSettings={careSettings}
          onOpenSettings={() => onNavigate('profile')}
        />
        <ConsistencyCalendar
          readings={allReadings}
          todayDate={todayDate}
          weeklyGoalDays={careSettings?.weeklyGoalDays || 5}
        />
      </div>

      {/* 6. Weekly glucose chart & Monthly report preview */}
      <div className="home-lower-grid">
        <WeeklyChart readings={allReadings} endDate={todayDate} />

        <section className="card monthly-preview-card">
          <div>
            <div className="progress-header" style={{ marginBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Monthly report preview</h2>
              <span className="date-pill">{monthly?.label || 'Previous month'}</span>
            </div>
            <p className="muted small">
              Compare your previous full month and this month-to-date progress for your
              next care visit.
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

      {/* Recent previous-date readings with Edit / Delete options */}
      <section className="card">
        <div className="progress-header">
          <div>
            <h2>Recent previous readings</h2>
            <p className="muted small" style={{ marginBottom: 0 }}>
              View, edit, or delete readings from earlier dates.
            </p>
          </div>
          <div className="button-row">
            {allReadings.length === 0 && onSeedDemo && (
              <button type="button" className="btn btn-soft btn-small" onClick={onSeedDemo}>
                Load sample previous data
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => onNavigate('history')}
            >
              View full history
            </button>
          </div>
        </div>

        {previousReadings.length === 0 ? (
          <div className="empty-state">
            <p>
              No previous-date readings yet. Load sample previous data or check back after
              logging readings over multiple days.
            </p>
          </div>
        ) : (
          <div className="stack">
            {previousReadings.map((reading) => (
              <ReadingCard
                key={reading.id}
                reading={reading}
                showDate
                careSettings={careSettings}
                onEdit={onEditReading}
                onDelete={onDeleteReading}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
