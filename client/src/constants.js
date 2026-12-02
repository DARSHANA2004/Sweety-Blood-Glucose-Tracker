export const SLOTS = [
  { key: 'morning', label: 'Morning (fasting)', hint: 'Before first meal' },
  { key: 'after_breakfast', label: 'After breakfast', hint: 'Post-breakfast check' },
  { key: 'after_lunch', label: 'After lunch', hint: 'Post-lunch check' },
  { key: 'after_dinner', label: 'After dinner', hint: 'Evening check' },
];

export function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLongDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date
    .toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
    .toUpperCase();
}

export function getGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function validateReadingClient({ date, slot, value }) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'Please select a valid date.';
  }

  if (date > getTodayLocalDate()) {
    return 'Date cannot be in the future.';
  }

  if (!slot || !SLOTS.some((s) => s.key === slot)) {
    return 'Please select a valid time slot.';
  }

  const trimmed = value === undefined || value === null ? '' : String(value).trim();
  if (trimmed === '') {
    return 'Please enter a glucose value.';
  }

  if (!/^-?\d+$/.test(trimmed)) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < 40 || num > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  return null;
}

export function formatAverage(avg) {
  if (avg === null || avg === undefined) return '—';
  return Number(avg).toFixed(1);
}

/**
 * Computes daily average glucose for the last 7 days ending on endDate.
 */
export function buildWeeklyTrend(readings, endDateStr) {
  const [y, m, d] = endDateStr.split('-').map(Number);
  const days = [];
  const byDate = new Map();

  for (const r of readings) {
    if (!byDate.has(r.date)) byDate.set(r.date, []);
    byDate.get(r.date).push(r.value);
  }

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dt = new Date(y, m - 1, d - offset);
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
    const values = byDate.get(iso) || [];
    const avg =
      values.length > 0
        ? Math.round((values.reduce((acc, v) => acc + v, 0) / values.length) * 10) / 10
        : null;
    days.push({
      date: iso,
      shortLabel: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: dt.getDate(),
      average: avg,
      count: values.length,
    });
  }

  return days;
}
