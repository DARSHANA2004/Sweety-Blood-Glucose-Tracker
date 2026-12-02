import React from 'react';
import { formatAverage } from '../constants';

export default function GlucoseSummary({ dailyReport }) {
  const count = dailyReport?.count || 0;
  const hasData = count > 0;

  return (
    <section className="summary-hero-grid" aria-label="Today's glucose summary">
      <div className="card summary-card summary-card-featured">
        <span className="summary-label">Today&apos;s average</span>
        <div className="summary-number-row">
          <span className="summary-number">
            {hasData ? formatAverage(dailyReport.average) : '—'}
          </span>
          <span className="summary-unit">mg/dL</span>
        </div>
        <span className="summary-meta">
          {hasData
            ? `Based on ${count} reading${count === 1 ? '' : 's'}`
            : 'No readings recorded today yet'}
        </span>
      </div>

      <div className="card summary-card">
        <span className="summary-label">Lowest</span>
        <div className="summary-number-row">
          <span className="summary-number">{hasData ? dailyReport.lowest : '—'}</span>
          <span className="summary-unit">mg/dL</span>
        </div>
        <span className="summary-meta">
          {hasData ? 'Lowest reading today' : 'Waiting for first reading'}
        </span>
      </div>

      <div className="card summary-card">
        <span className="summary-label">Highest</span>
        <div className="summary-number-row">
          <span className="summary-number">{hasData ? dailyReport.highest : '—'}</span>
          <span className="summary-unit">mg/dL</span>
        </div>
        <span className="summary-meta">
          {hasData ? 'Highest reading today' : 'Waiting for first reading'}
        </span>
      </div>
    </section>
  );
}
