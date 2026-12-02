import React from 'react';
import { buildConsistencyCalendar } from '../utils/guidance';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ConsistencyCalendar({ readings = [], todayDate, weeklyGoalDays = 5 }) {
  const { monthLabel, cells, activeDaysThisWeek } = buildConsistencyCalendar(
    readings,
    todayDate
  );

  const goalMet = activeDaysThisWeek >= weeklyGoalDays;

  return (
    <section className="card" aria-label="Consistency calendar">
      <div className="progress-header">
        <div>
          <h2>Consistency calendar</h2>
          <p className="muted small" style={{ marginBottom: 0 }}>
            {monthLabel} • Days with recorded readings
          </p>
        </div>
        <span className="progress-badge">
          {activeDaysThisWeek} of {weeklyGoalDays} days this week
        </span>
      </div>

      <p className="small" style={{ marginBottom: '0.85rem', color: 'var(--primary)' }}>
        {goalMet
          ? `Milestone reached! You logged readings on ${activeDaysThisWeek} days in the last 7 days.`
          : `You've checked in on ${activeDaysThisWeek} day${
              activeDaysThisWeek === 1 ? '' : 's'
            } this week toward your ${weeklyGoalDays}-day routine.`}
      </p>

      <div className="calendar-grid">
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-weekday">
            {day}
          </div>
        ))}
        {cells.map((cell) => {
          if (cell.empty) {
            return <div key={cell.key} className="calendar-cell empty" />;
          }
          return (
            <div
              key={cell.key}
              className={`calendar-cell ${cell.count > 0 ? 'has-readings' : ''} ${
                cell.isToday ? 'is-today' : ''
              } ${cell.isFuture ? 'is-future' : ''}`}
              title={
                cell.count > 0
                  ? `${cell.date}: ${cell.count} reading${cell.count === 1 ? '' : 's'}`
                  : cell.date
              }
            >
              <span>{cell.day}</span>
              {cell.count > 0 && (
                <span className="calendar-dots" aria-hidden="true">
                  {Array.from({ length: Math.min(cell.count, 4) }).map((_, i) => (
                    <i key={i} />
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
