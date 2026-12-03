import React from 'react';
import { buildWeeklyTrend } from '../constants';

export default function WeeklyChart({ readings = [], endDate }) {
  const days = buildWeeklyTrend(readings, endDate);
  const pointsWithData = days.filter((d) => d.average !== null);

  if (pointsWithData.length === 0) {
    return (
      <section className="card chart-card">
        <div className="progress-header">
          <div>
            <h2>7-day glucose trend</h2>
            <p className="muted small" style={{ marginBottom: 0 }}>
              Daily average across the past 7 days.
            </p>
          </div>
        </div>
        <div className="empty-state">
          <p>Record readings across a few days to see your 7-day trend chart.</p>
        </div>
      </section>
    );
  }

  const width = 520;
  const height = 210;
  const padLeft = 42;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 38;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const vals = pointsWithData.map((d) => d.average);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const minVal = Math.max(40, Math.floor((rawMin - 15) / 10) * 10);
  const maxVal = Math.min(600, Math.ceil((rawMax + 15) / 10) * 10);
  const span = Math.max(20, maxVal - minVal);

  const coords = days.map((day, index) => {
    const x = padLeft + (index / (days.length - 1)) * innerW;
    const y =
      day.average === null
        ? null
        : padTop + innerH - ((day.average - minVal) / span) * innerH;
    return { ...day, x, y };
  });

  const activeCoords = coords.filter((c) => c.y !== null);
  const pathD = activeCoords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const midVal = Math.round((minVal + maxVal) / 2);
  const yTicks = [maxVal, midVal, minVal];

  return (
    <section className="card chart-card">
      <div className="progress-header">
        <div>
          <h2>7-day glucose trend</h2>
          <p className="muted small" style={{ marginBottom: 0 }}>
            Daily average (mg/dL) over the last 7 days
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="7-day glucose line chart">
        {yTicks.map((tick) => {
          const y = padTop + innerH - ((tick - minVal) / span) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#CBDEE1"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#5A6D74"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {activeCoords.length > 1 && (
          <path
            d={pathD}
            fill="none"
            stroke="#31464D"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((pt) => (
          <g key={pt.date}>
            {pt.y !== null && (
              <>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5"
                  fill="#FFFFFF"
                  stroke="#4A5D64"
                  strokeWidth="2.5"
                />
                <text
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#1E2629"
                >
                  {pt.average.toFixed(1)}
                </text>
              </>
            )}
            <text
              x={pt.x}
              y={height - 12}
              textAnchor="middle"
              fontSize="11"
              fill="#5A6D74"
            >
              {pt.shortLabel} {pt.dayNum}
            </text>
          </g>
        ))}
      </svg>
    </section>
  );
}
