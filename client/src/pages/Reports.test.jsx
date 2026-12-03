import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Reports from './Reports';

const readings = [
  { id: 1, date: '2026-12-02', slot: 'after_lunch', value: 140, slotLabel: 'After lunch' },
  { id: 2, date: '2026-12-01', slot: 'morning', value: 100, slotLabel: 'Morning (fasting)' },
];

const reports = {
  daily: {
    label: 'Tuesday, 1 December',
    count: 1,
    highest: 100,
    lowest: 100,
    average: 100,
    readings: [readings[1]],
  },
  monthToDate: { label: 'December 2026', count: 2, highest: 140, lowest: 100, average: 120, readings },
  monthly: { label: 'November 2026', count: 0 },
};

function renderReports(props = {}) {
  return render(
    <Reports
      user={{ name: 'Darshana', email: 'darsh@example.com' }}
      selectedDate="2026-12-01"
      onChangeDate={vi.fn()}
      reports={reports}
      readings={readings}
      loading={false}
      careSettings={{ useTargets: true, beforeMealMin: 80, afterMealMax: 180 }}
      onEditReading={vi.fn()}
      onDeleteReading={vi.fn()}
      onNavigate={vi.fn()}
      {...props}
    />
  );
}

describe('Reports page', () => {
  it('shows the three required report cards', async () => {
    renderReports();

    expect(screen.getByRole('heading', { name: 'Daily' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Month-to-date' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Monthly (Previous)' })
    ).toBeInTheDocument();

    // Empty state copy for the month with no data.
    expect(
      screen.getByText('No readings recorded during the previous month.')
    ).toBeInTheDocument();

    // Lazy-loaded month chart resolves and renders inside the page. First run
    // has to transform Recharts, so allow well over the default 1s timeout.
    expect(
      await screen.findByRole(
        'heading',
        { name: /Glucose trend · December 2026/i },
        { timeout: 20000 }
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(/2 readings · avg 120\.0 mg\/dL · low 100 · high 140/i)
    ).toBeInTheDocument();
  });

  it('falls back to a loading card before the first report arrives', () => {
    renderReports({ reports: null, loading: true });
    expect(screen.getByText('Loading reports...')).toBeInTheDocument();
  });

  it('lists the selected day readings with their slot', async () => {
    renderReports();

    expect(
      await screen.findByRole('heading', { name: /Readings for Tuesday, 1 December/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText('Morning (fasting)').length).toBeGreaterThan(0);
  });
});
