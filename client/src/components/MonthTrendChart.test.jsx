import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MonthTrendChart, {
  buildMonthSeries,
  niceYScale,
} from './MonthTrendChart';

const readings = [
  { id: 1, date: '2026-10-20', slot: 'after_dinner', value: 150 },
  { id: 2, date: '2026-10-03', slot: 'morning', value: 95 },
  { id: 3, date: '2026-10-03', slot: 'after_lunch', value: 120 },
  { id: 4, date: '2026-09-30', slot: 'morning', value: 99 }, // previous month
  { id: 5, date: '2026-11-02', slot: 'morning', value: 90 }, // next month
  { id: 6, date: '2026-10-21', slot: 'morning', value: 'not-a-number' },
];

describe('buildMonthSeries', () => {
  it('keeps only readings from the selected month', () => {
    const { points, monthLabel } = buildMonthSeries(readings, '2026-10-15');

    expect(monthLabel).toBe('October 2026');
    expect(points.map((p) => p.id)).toEqual([2, 3, 1]);
  });

  it('orders points chronologically regardless of API order', () => {
    const { points } = buildMonthSeries(readings, '2026-10-15');
    const times = points.map((p) => p.t);

    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(points[0].date).toBe('2026-10-03');
    expect(points[2].date).toBe('2026-10-20');
  });

  it('spreads different slots on the same date across the day', () => {
    const { points } = buildMonthSeries(readings, '2026-10-15');
    const [morning, afterLunch] = points;

    expect(morning.date).toBe('2026-10-03');
    expect(afterLunch.date).toBe('2026-10-03');
    expect(afterLunch.t).toBeGreaterThan(morning.t);
  });

  it('drops readings whose value is not numeric', () => {
    const { points } = buildMonthSeries(readings, '2026-10-15');
    expect(points.some((p) => p.id === 6)).toBe(false);
  });

  it('spans the full month so the axis never truncates', () => {
    const { start, end } = buildMonthSeries(readings, '2026-10-15');

    expect(new Date(start).getDate()).toBe(1);
    expect(new Date(start).getMonth()).toBe(9);
    expect(end - start).toBe(31 * 24 * 60 * 60 * 1000);
  });

  it('returns an empty series for an unparseable date', () => {
    expect(buildMonthSeries(readings, 'nonsense')).toEqual({
      points: [],
      start: 0,
      end: 0,
      monthLabel: '',
    });
    expect(buildMonthSeries(readings, '2026-13-45').points).toEqual([]);
    expect(buildMonthSeries(undefined, '2026-10-15').points).toEqual([]);
  });
});

describe('niceYScale', () => {
  it('rounds the axis out to clean, evenly spaced ticks', () => {
    expect(niceYScale([68, 214], 80, 180)).toEqual({
      domain: [50, 250],
      ticks: [50, 100, 150, 200, 250],
      bandVisible: true,
    });
  });

  it('keeps a tight range readable with whole-number steps', () => {
    expect(niceYScale([95, 103], 80, 180)).toMatchObject({
      domain: [80, 120],
      ticks: [80, 90, 100, 110, 120],
    });
  });

  it('reports the target band as hidden when it falls outside the axis', () => {
    const scale = niceYScale([205, 225], 80, 180);
    expect(scale.bandVisible).toBe(false);
    expect(scale.domain[0]).toBeGreaterThan(180);
  });
});

describe('MonthTrendChart', () => {
  it('shows an empty state when the month has no readings', () => {
    render(
      <MonthTrendChart readings={[]} selectedDate="2026-10-15" careSettings={{}} />
    );

    expect(
      screen.getByRole('heading', { name: /Glucose trend · October 2026/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No readings recorded in this month yet\./i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Add a reading this month to see the trend line here\./i)
    ).toBeInTheDocument();
  });

  it('summarises the month in the subtitle', () => {
    render(
      <MonthTrendChart readings={readings} selectedDate="2026-10-15" careSettings={{}} />
    );

    // 3 usable readings in October; the out-of-range value and other months drop out.
    expect(screen.getByText(/3 readings · avg 121\.7 mg\/dL · low 95 · high 150/i)).toBeInTheDocument();
    expect(
      screen.getByText(/shaded band = 80–180 mg\/dL target/i)
    ).toBeInTheDocument();
  });

  it('hides the target band copy when targets are switched off', () => {
    render(
      <MonthTrendChart
        readings={readings}
        selectedDate="2026-10-15"
        careSettings={{ useTargets: false }}
      />
    );

    expect(screen.queryByText(/shaded band/i)).not.toBeInTheDocument();
  });
});
