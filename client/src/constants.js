export const SLOTS = [
  { key: 'morning', label: 'Morning (fasting)' },
  { key: 'after_breakfast', label: 'After breakfast' },
  { key: 'after_lunch', label: 'After lunch' },
  { key: 'after_dinner', label: 'After dinner' },
];

export function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
