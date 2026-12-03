const SLOTS = [
  { key: 'morning', label: 'Morning (fasting)', order: 1, article: 'a' },
  { key: 'after_breakfast', label: 'After breakfast', order: 2, article: 'an' },
  { key: 'after_lunch', label: 'After lunch', order: 3, article: 'an' },
  { key: 'after_dinner', label: 'After dinner', order: 4, article: 'an' },
];

const SLOT_BY_KEY = Object.fromEntries(SLOTS.map((s) => [s.key, s]));
const SLOT_BY_LABEL = Object.fromEntries(SLOTS.map((s) => [s.label.toLowerCase(), s]));

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Returns today's date in YYYY-MM-DD format using server local time.
 */
function getTodayDateString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates strict YYYY-MM-DD calendar dates (rejecting e.g. 2026-02-30).
 */
function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Normalizes a slot key or display label to its canonical slot definition.
 */
function resolveSlot(rawSlot) {
  if (typeof rawSlot !== 'string') return null;
  const trimmed = rawSlot.trim();
  return SLOT_BY_KEY[trimmed] || SLOT_BY_LABEL[trimmed.toLowerCase()] || null;
}

function getDuplicateSlotMessage(slotKey) {
  const slot = SLOT_BY_KEY[slotKey];
  if (!slot) {
    return 'You already have a reading for this slot and date.';
  }
  return `You already have ${slot.article} ${slot.label} reading for this date.`;
}

/**
 * Validates glucose value according to Sweety rules:
 * - Required: "Please enter a glucose value."
 * - Whole number between 40 and 600: "Value must be between 40 and 600 mg/dl."
 */
function validateGlucoseValue(rawValue) {
  if (rawValue === undefined || rawValue === null) {
    return { valid: false, error: 'Please enter a glucose value.' };
  }

  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { valid: false, error: 'Please enter a glucose value.' };
    }
    if (!/^-?\d+$/.test(trimmed)) {
      return { valid: false, error: 'Value must be between 40 and 600 mg/dl.' };
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 40 || parsed > 600) {
      return { valid: false, error: 'Value must be between 40 and 600 mg/dl.' };
    }
    return { valid: true, value: parsed };
  }

  if (typeof rawValue === 'number') {
    if (!Number.isInteger(rawValue) || rawValue < 40 || rawValue > 600) {
      return { valid: false, error: 'Value must be between 40 and 600 mg/dl.' };
    }
    return { valid: true, value: rawValue };
  }

  return { valid: false, error: 'Value must be between 40 and 600 mg/dl.' };
}

/**
 * Validates reading input fields (date, slot, value).
 */
function validateReadingInput({ date, slot, value }, today = getTodayDateString()) {
  if (!isValidDateString(date)) {
    return { valid: false, error: 'Please select a valid date.' };
  }

  if (date > today) {
    return { valid: false, error: 'Date cannot be in the future.' };
  }

  const resolvedSlot = resolveSlot(slot);
  if (!resolvedSlot) {
    return { valid: false, error: 'Please select a valid time slot.' };
  }

  const valueResult = validateGlucoseValue(value);
  if (!valueResult.valid) {
    return valueResult;
  }

  return {
    valid: true,
    data: {
      date,
      slot: resolvedSlot.key,
      value: valueResult.value,
    },
  };
}

function validateRegisterInput({ name, email, password }) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!cleanName) {
    return { valid: false, error: 'Please enter your name.' };
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (rawPassword.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters long.' };
  }

  return {
    valid: true,
    data: {
      name: cleanName,
      email: cleanEmail,
      password: rawPassword,
    },
  };
}

function validateLoginInput({ email, password }) {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!cleanEmail || !rawPassword) {
    return { valid: false, error: 'Email and password are required.' };
  }

  return {
    valid: true,
    data: {
      email: cleanEmail,
      password: rawPassword,
    },
  };
}

function formatSingleDateLabel(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
}

function formatDateRangeLabel(startStr, endStr) {
  const [sYear, sMonth, sDay] = startStr.split('-').map(Number);
  const [eYear, eMonth, eDay] = endStr.split('-').map(Number);

  if (sYear === eYear && sMonth === eMonth) {
    return `${sDay} ${MONTHS_SHORT[sMonth - 1]} – ${eDay} ${MONTHS_SHORT[eMonth - 1]} ${eYear}`;
  }
  if (sYear === eYear) {
    return `${sDay} ${MONTHS_SHORT[sMonth - 1]} – ${eDay} ${MONTHS_SHORT[eMonth - 1]} ${eYear}`;
  }
  return `${sDay} ${MONTHS_SHORT[sMonth - 1]} ${sYear} – ${eDay} ${MONTHS_SHORT[eMonth - 1]} ${eYear}`;
}

/**
 * Computes exact date ranges and display labels for Daily, Month-to-date, and Monthly reports.
 */
function getReportRanges(selectedDate) {
  const [year, month] = selectedDate.split('-').map(Number);

  // Daily
  const dailyStart = selectedDate;
  const dailyEnd = selectedDate;

  // Month-to-date: 1st of selectedDate's month through selectedDate
  const mtdStart = `${year}-${String(month).padStart(2, '0')}-01`;
  const mtdEnd = selectedDate;

  // Monthly: whole previous month
  const prevMonthYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevMonthLastDay = new Date(Date.UTC(prevMonthYear, prevMonth, 0)).getUTCDate();
  const prevMonthPadded = String(prevMonth).padStart(2, '0');
  const prevStart = `${prevMonthYear}-${prevMonthPadded}-01`;
  const prevEnd = `${prevMonthYear}-${prevMonthPadded}-${String(prevMonthLastDay).padStart(2, '0')}`;

  return {
    daily: {
      startDate: dailyStart,
      endDate: dailyEnd,
      label: formatSingleDateLabel(selectedDate),
    },
    monthToDate: {
      startDate: mtdStart,
      endDate: mtdEnd,
      label: formatDateRangeLabel(mtdStart, mtdEnd),
    },
    monthly: {
      startDate: prevStart,
      endDate: prevEnd,
      label: formatDateRangeLabel(prevStart, prevEnd),
    },
  };
}

const PAGINATION_DEFAULT_LIMIT = 20;
const PAGINATION_MAX_LIMIT = 100;

/**
 * Parses `?page=&limit=` for GET /api/readings.
 *
 * Returns `{ paginated: false }` when neither parameter is supplied, so the
 * endpoint keeps its original "return every reading" behaviour and pagination
 * is something a client opts into.
 */
function parsePagination({ page, limit } = {}) {
  if (page === undefined && limit === undefined) {
    return { paginated: false };
  }

  let pageNumber = 1;
  if (page !== undefined) {
    pageNumber = Number(page);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      return { valid: false, error: 'Page must be a whole number of at least 1.' };
    }
  }

  let limitNumber = PAGINATION_DEFAULT_LIMIT;
  if (limit !== undefined) {
    limitNumber = Number(limit);
    if (
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > PAGINATION_MAX_LIMIT
    ) {
      return {
        valid: false,
        error: `Limit must be a whole number between 1 and ${PAGINATION_MAX_LIMIT}.`,
      };
    }
  }

  return { valid: true, paginated: true, page: pageNumber, limit: limitNumber };
}

module.exports = {
  SLOTS,
  SLOT_BY_KEY,
  getTodayDateString,
  isValidDateString,
  resolveSlot,
  getDuplicateSlotMessage,
  validateGlucoseValue,
  validateReadingInput,
  validateRegisterInput,
  validateLoginInput,
  getReportRanges,
  parsePagination,
  PAGINATION_DEFAULT_LIMIT,
  PAGINATION_MAX_LIMIT,
};
