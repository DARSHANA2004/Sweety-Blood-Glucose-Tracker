const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  validateGlucoseValue,
  validateReadingInput,
  getDuplicateSlotMessage,
  getReportRanges,
} = require('../src/utils/validation');

describe('Reading validation rules', () => {
  it('requires a glucose value', () => {
    for (const empty of [undefined, null, '', '   ']) {
      const result = validateGlucoseValue(empty);
      assert.equal(result.valid, false);
      assert.equal(result.error, 'Please enter a glucose value.');
    }
  });

  it('requires a whole number between 40 and 600', () => {
    for (const bad of [39, 601, 120.5, '120.5', 'abc', -5, 0]) {
      const result = validateGlucoseValue(bad);
      assert.equal(result.valid, false);
      assert.equal(result.error, 'Value must be between 40 and 600 mg/dl.');
    }

    for (const good of [40, '40', 118, ' 250 ', 600]) {
      const result = validateGlucoseValue(good);
      assert.equal(result.valid, true);
      assert.equal(result.value, Number(String(good).trim()));
    }
  });

  it('rejects future dates and invalid calendar dates', () => {
    const today = '2026-10-15';

    const future = validateReadingInput(
      { date: '2026-10-16', slot: 'morning', value: 100 },
      today
    );
    assert.equal(future.valid, false);
    assert.equal(future.error, 'Date cannot be in the future.');

    const invalidCalendar = validateReadingInput(
      { date: '2026-02-30', slot: 'morning', value: 100 },
      today
    );
    assert.equal(invalidCalendar.valid, false);
    assert.equal(invalidCalendar.error, 'Please select a valid date.');

    const onToday = validateReadingInput(
      { date: '2026-10-15', slot: 'after_lunch', value: 145 },
      today
    );
    assert.equal(onToday.valid, true);
    assert.deepEqual(onToday.data, {
      date: '2026-10-15',
      slot: 'after_lunch',
      value: 145,
    });
  });

  it('formats duplicate slot error messages clearly', () => {
    assert.equal(
      getDuplicateSlotMessage('after_lunch'),
      'You already have an After lunch reading for this date.'
    );
    assert.equal(
      getDuplicateSlotMessage('morning'),
      'You already have a Morning (fasting) reading for this date.'
    );
  });
});

describe('Report date ranges', () => {
  it('computes Daily, Month-to-date, and Monthly ranges for 15 Oct 2026', () => {
    const ranges = getReportRanges('2026-10-15');

    assert.deepEqual(ranges.daily, {
      startDate: '2026-10-15',
      endDate: '2026-10-15',
      label: '15 Oct 2026',
    });
    assert.deepEqual(ranges.monthToDate, {
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      label: '1 Oct – 15 Oct 2026',
    });
    assert.deepEqual(ranges.monthly, {
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      label: '1 Sep – 30 Sep 2026',
    });
  });

  it('rolls back to December of previous year when selected date is in January', () => {
    const ranges = getReportRanges('2026-01-10');
    assert.deepEqual(ranges.monthly, {
      startDate: '2025-12-01',
      endDate: '2025-12-31',
      label: '1 Dec – 31 Dec 2025',
    });
  });

  it('handles leap-year February correctly for March dates', () => {
    const ranges = getReportRanges('2024-03-05');
    assert.deepEqual(ranges.monthly, {
      startDate: '2024-02-01',
      endDate: '2024-02-29',
      label: '1 Feb – 29 Feb 2024',
    });
  });
});
