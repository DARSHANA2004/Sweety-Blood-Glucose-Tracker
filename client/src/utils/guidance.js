const SETTINGS_PREFIX = 'sweety_care_settings_';

export const DEFAULT_CARE_SETTINGS = {
  useTargets: true,
  beforeMealMin: 80,
  beforeMealMax: 130,
  afterMealMax: 180,
  weeklyGoalDays: 5,
  remindersEnabled: false,
  reminderSlot: 'morning',
};

export function loadCareSettings(userId) {
  if (!userId) return { ...DEFAULT_CARE_SETTINGS };
  try {
    const raw = localStorage.getItem(`${SETTINGS_PREFIX}${userId}`);
    if (!raw) return { ...DEFAULT_CARE_SETTINGS };
    return { ...DEFAULT_CARE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CARE_SETTINGS };
  }
}

export function saveCareSettings(userId, settings) {
  if (!userId) return;
  localStorage.setItem(`${SETTINGS_PREFIX}${userId}`, JSON.stringify(settings));
}

/**
 * Classifies a reading against general/configured non-diagnostic targets:
 * - Below 70 mg/dL -> 'low'
 * - Above slot target -> 'high'
 * - Within target -> 'in_target'
 * - Targets disabled -> 'neutral'
 */
export function getReadingStatus(reading, settings = DEFAULT_CARE_SETTINGS) {
  if (!reading || typeof reading.value !== 'number') {
    return { status: 'neutral', label: 'Recorded' };
  }

  if (reading.value < 70) {
    return { status: 'low', label: 'Low glucose (below 70 mg/dL)' };
  }

  if (!settings?.useTargets) {
    return { status: 'neutral', label: 'Recorded' };
  }

  const isFasting = reading.slot === 'morning';
  const minTarget = isFasting ? Number(settings.beforeMealMin || 80) : 70;
  const maxTarget = isFasting
    ? Number(settings.beforeMealMax || 130)
    : Number(settings.afterMealMax || 180);

  if (reading.value > maxTarget) {
    return {
      status: 'high',
      label: `Above target (>${maxTarget} mg/dL)`,
      maxTarget,
    };
  }

  if (reading.value < minTarget) {
    return {
      status: 'below_target',
      label: `Below ${minTarget} mg/dL`,
    };
  }

  return {
    status: 'in_target',
    label: 'Within target',
  };
}

/**
 * Generates personal, multi-reading insights from actual user data.
 * Never draws conclusions from a single reading.
 */
export function computePersonalInsights(readings = [], todayDate, settings = DEFAULT_CARE_SETTINGS) {
  if (!readings || readings.length < 3) {
    return [
      'Keep logging readings over a few days to unlock personalized consistency and pattern insights.',
    ];
  }

  const insights = [];
  const [y, m, d] = todayDate.split('-').map(Number);
  const sevenDaysAgoDt = new Date(Date.UTC(y, m - 1, d - 6));
  const sevenDaysAgo = `${sevenDaysAgoDt.getUTCFullYear()}-${String(
    sevenDaysAgoDt.getUTCMonth() + 1
  ).padStart(2, '0')}-${String(sevenDaysAgoDt.getUTCDate()).padStart(2, '0')}`;

  const recent7 = readings.filter((r) => r.date >= sevenDaysAgo && r.date <= todayDate);
  const morningRecent = recent7.filter((r) => r.slot === 'morning');
  if (morningRecent.length >= 3) {
    insights.push(
      `Your morning readings have been recorded consistently this week (${morningRecent.length} of the last 7 days).`
    );
  }

  const afterMealMax = Number(settings?.afterMealMax || 180);
  const afterDinnerReadings = readings.filter((r) => r.slot === 'after_dinner').slice(0, 14);
  const elevatedDinnerCount = afterDinnerReadings.filter((r) => r.value > afterMealMax).length;
  if (afterDinnerReadings.length >= 3 && elevatedDinnerCount >= 2) {
    insights.push(
      `Your after-dinner readings were above ${afterMealMax} mg/dL on ${elevatedDinnerCount} recent days. Consider discussing this pattern with your healthcare provider.`
    );
  }

  const lowCount = readings.slice(0, 20).filter((r) => r.value < 70).length;
  if (lowCount >= 2) {
    insights.push(
      `You logged ${lowCount} low readings (below 70 mg/dL) recently. Sharing these times with your care team can help review your plan.`
    );
  }

  const currentMonthPrefix = todayDate.slice(0, 7);
  const monthReadings = readings.filter((r) => r.date.startsWith(currentMonthPrefix));
  if (monthReadings.length >= 5) {
    insights.push(
      `You have ${monthReadings.length} readings recorded this month—enough data to review your monthly average and trends in Reports.`
    );
  }

  if (insights.length === 0) {
    insights.push(
      `You have ${readings.length} total readings saved. Reviewing daily and monthly reports helps prepare for healthcare visits.`
    );
  }

  return insights.slice(0, 3);
}

/**
 * Builds monthly calendar cells and weekly goal completion count.
 */
export function buildConsistencyCalendar(readings = [], todayDate) {
  const [year, month, todayDay] = todayDate.split('-').map(Number);
  const firstDayWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0=Sun
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;

  const countsByDate = new Map();
  for (const r of readings) {
    countsByDate.set(r.date, (countsByDate.get(r.date) || 0) + 1);
  }

  const cells = [];
  for (let i = 0; i < firstDayWeekday; i += 1) {
    cells.push({ empty: true, key: `blank-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = `${monthPrefix}-${String(day).padStart(2, '0')}`;
    const count = countsByDate.get(iso) || 0;
    cells.push({
      empty: false,
      key: iso,
      day,
      date: iso,
      count,
      isToday: day === todayDay,
      isFuture: day > todayDay,
    });
  }

  // Current 7-day rolling window active days
  let activeDaysThisWeek = 0;
  for (let offset = 0; offset < 7; offset += 1) {
    const dt = new Date(Date.UTC(year, month - 1, todayDay - offset));
    const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(
      2,
      '0'
    )}-${String(dt.getUTCDate()).padStart(2, '0')}`;
    if ((countsByDate.get(iso) || 0) > 0) {
      activeDaysThisWeek += 1;
    }
  }

  const monthLabel = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return { monthLabel, cells, activeDaysThisWeek };
}
