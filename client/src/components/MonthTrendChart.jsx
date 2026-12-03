import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceArea,
  CartesianGrid,
} from 'recharts';
import { formatAverage } from '../constants';

/**
 * Where each of the four daily slots sits on the clock. Giving every reading a
 * plausible time means several readings on the same date spread out horizontally
 * instead of stacking on a single x-position.
 */
const SLOT_HOURS = {
  morning: 7,
  after_breakfast: 9,
  after_lunch: 14,
  after_dinner: 21,
};

const SLOT_LABELS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

/** Roughly every fifth day, so the axis stays readable at any width. */
const MONTH_TICK_DAYS = [1, 5, 10, 15, 20, 25, 31];

/**
 * Pure helper, kept separate from rendering so it can be unit tested.
 *
 * Picks the readings belonging to the month of `selectedDate`, stamps each one
 * with a timestamp for the x-axis, and sorts them chronologically. Also returns
 * the month boundaries so the axis spans the whole month even when only a few
 * days have readings yet.
 */
export function buildMonthSeries(readings, selectedDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate || '')) {
    return { points: [], start: 0, end: 0, monthLabel: '' };
  }

  const [year, month] = selectedDate.split('-').map(Number);
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
  const start = new Date(year, month - 1, 1).getTime();
  const end = new Date(year, month, 1).getTime(); // exclusive

  const points = (readings || [])
    .filter((r) => r && r.date && r.date.startsWith(monthPrefix))
    .map((r) => {
      const [y, m, d] = r.date.split('-').map(Number);
      const hour = SLOT_HOURS[r.slot] ?? 12;
      return {
        id: r.id,
        t: new Date(y, m - 1, d, hour, 0, 0, 0).getTime(),
        date: r.date,
        slot: r.slot,
        value: Number(r.value),
      };
    })
    .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.value))
    .sort((a, b) => a.t - b.t);

  return {
    points,
    start,
    end,
    monthLabel: new Date(year, month - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
  };
}

/**
 * Rounds the y-axis out to whole numbers so the ticks read 50/100/150 rather
 * than 48/98/148, and reports which ticks to draw.
 */
export function niceYScale(values, targetLow, targetHigh) {
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const lo = Math.max(0, dataMin - 10);
  const hi = dataMax + 10;
  const rough = (hi - lo) / 5 || 10;

  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 5, 10]
      .map((m) => m * magnitude)
      .find((c) => c >= rough) || magnitude * 10;

  const min = Math.floor(lo / step) * step;
  const max = Math.ceil(hi / step) * step;
  const ticks = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);

  const bandVisible =
    targetLow !== null && targetHigh > min && targetLow < max;

  return { domain: [min, max], ticks, bandVisible };
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-when">
        {new Date(point.t).toLocaleDateString('en-US', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })}{' '}
        · {SLOT_LABELS[point.slot] || point.slot}
      </div>
      <div className="chart-tooltip-value">{point.value} mg/dL</div>
    </div>
  );
}

export default function MonthTrendChart({ readings, selectedDate, careSettings }) {
  const { points, start, end, monthLabel } = useMemo(
    () => buildMonthSeries(readings, selectedDate),
    [readings, selectedDate]
  );

  const values = points.map((p) => p.value);
  const hasData = values.length > 0;
  const lowest = hasData ? Math.min(...values) : null;
  const highest = hasData ? Math.max(...values) : null;
  const average = hasData
    ? formatAverage(values.reduce((sum, v) => sum + v, 0) / values.length)
    : null;

  const showTargets = careSettings?.useTargets !== false;
  const targetLow = Number(careSettings?.beforeMealMin) || 80;
  const targetHigh = Number(careSettings?.afterMealMax) || 180;

  const { domain, ticks: yTicks, bandVisible } = hasData
    ? niceYScale(values, targetLow, targetHigh)
    : { domain: [0, 1], ticks: [0, 1], bandVisible: false };

  const monthStart = new Date(start);
  const dayTicks = MONTH_TICK_DAYS.map((day) =>
    new Date(monthStart.getFullYear(), monthStart.getMonth(), day).getTime()
  ).filter((t) => t < end);

  return (
    <section className="card">
      <div className="progress-header">
        <div>
          <h2>Glucose trend · {monthLabel}</h2>
          <p className="muted small" style={{ marginBottom: 0 }}>
            {hasData
              ? `${points.length} reading${points.length === 1 ? '' : 's'} · avg ${average} mg/dL · low ${lowest} · high ${highest}${
                  showTargets && bandVisible
                    ? ` · shaded band = ${targetLow}–${targetHigh} mg/dL target`
                    : ''
                }`
              : 'No readings recorded in this month yet.'}
          </p>
        </div>
      </div>

      {!hasData ? (
        <div className="empty-state">
          <p>Add a reading this month to see the trend line here.</p>
        </div>
      ) : (
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 8, right: 14, bottom: 14, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                type="number"
                dataKey="t"
                scale="time"
                domain={[start, end]}
                ticks={dayTicks}
                tickFormatter={(t) => String(new Date(t).getDate())}
                tickLine={false}
                tickMargin={6}
                axisLine={{ stroke: 'var(--border)' }}
                tick={{ fill: 'var(--muted)', fontSize: 12 }}
                label={{
                  value: 'Day of month',
                  position: 'insideBottom',
                  offset: -4,
                  fill: 'var(--muted)',
                  fontSize: 12,
                }}
              />
              <YAxis
                domain={domain}
                ticks={yTicks}
                tickLine={false}
                axisLine={{ stroke: 'var(--border)' }}
                tick={{ fill: 'var(--muted)', fontSize: 12 }}
                width={52}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)' }} />
              {showTargets && bandVisible && (
                <ReferenceArea
                  y1={targetLow}
                  y2={targetHigh}
                  fill="var(--accent)"
                  fillOpacity={0.08}
                  strokeOpacity={0.25}
                />
              )}
              <Line
                type="monotone"
                dataKey="value"
                name="Glucose"
                stroke="var(--accent)"
                strokeWidth={2}
                dot={{ r: 3, fill: 'var(--accent)', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
