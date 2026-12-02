const { SLOT_BY_KEY, getReportRanges } = require('./validation');

function normalizeDateValue(value) {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(value);
}

function serializeReading(row) {
  const slotInfo = SLOT_BY_KEY[row.slot];
  return {
    id: row.id,
    date: normalizeDateValue(row.reading_date),
    slot: row.slot,
    slotLabel: slotInfo ? slotInfo.label : row.slot,
    value: Number(row.value),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function computeSummaryStats(values) {
  if (!values || values.length === 0) {
    return {
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    };
  }

  let highest = values[0];
  let lowest = values[0];
  let sum = 0;

  for (const val of values) {
    if (val > highest) highest = val;
    if (val < lowest) lowest = val;
    sum += val;
  }

  const average = Math.round((sum / values.length) * 10) / 10;

  return {
    count: values.length,
    highest,
    lowest,
    average,
  };
}

async function buildReports(pool, userId, selectedDate) {
  const ranges = getReportRanges(selectedDate);

  const [dailyResult, mtdResult, monthlyResult] = await Promise.all([
    pool.query(
      `SELECT id, reading_date, slot, value, created_at, updated_at
       FROM readings
       WHERE user_id = $1 AND reading_date = $2`,
      [userId, ranges.daily.startDate]
    ),
    pool.query(
      `SELECT value
       FROM readings
       WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3`,
      [userId, ranges.monthToDate.startDate, ranges.monthToDate.endDate]
    ),
    pool.query(
      `SELECT value
       FROM readings
       WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3`,
      [userId, ranges.monthly.startDate, ranges.monthly.endDate]
    ),
  ]);

  const dailyReadings = dailyResult.rows
    .map(serializeReading)
    .sort((a, b) => {
      const orderA = SLOT_BY_KEY[a.slot]?.order ?? 99;
      const orderB = SLOT_BY_KEY[b.slot]?.order ?? 99;
      return orderA - orderB;
    });

  return {
    selectedDate,
    daily: {
      ...ranges.daily,
      ...computeSummaryStats(dailyReadings.map((r) => r.value)),
      readings: dailyReadings,
    },
    monthToDate: {
      ...ranges.monthToDate,
      ...computeSummaryStats(mtdResult.rows.map((r) => Number(r.value))),
    },
    monthly: {
      ...ranges.monthly,
      ...computeSummaryStats(monthlyResult.rows.map((r) => Number(r.value))),
    },
  };
}

module.exports = {
  normalizeDateValue,
  serializeReading,
  computeSummaryStats,
  buildReports,
};
