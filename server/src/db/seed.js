const path = require('path');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { createPool } = require('./pool');
const { initDatabase } = require('./init');
const { getTodayDateString } = require('../utils/validation');

function shiftDate(baseDateStr, deltaDays) {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

function getPrevMonthDates(baseDateStr) {
  const [y, m] = baseDateStr.split('-').map(Number);
  const prevYear = m === 1 ? y - 1 : y;
  const prevMonth = m === 1 ? 12 : m - 1;
  const padM = String(prevMonth).padStart(2, '0');
  return [
    `${prevYear}-${padM}-04`,
    `${prevYear}-${padM}-12`,
    `${prevYear}-${padM}-19`,
    `${prevYear}-${padM}-25`,
  ];
}

/**
 * Inserts realistic sample readings on previous dates (past 6 days + previous month)
 * while leaving today empty so the user can test recording today's slots immediately.
 */
async function seedSampleReadingsForUser(pool, userId, today = getTodayDateString()) {
  const sampleEntries = [
    // Past 6 days (excluding today)
    { date: shiftDate(today, -1), slot: 'morning', value: 98 },
    { date: shiftDate(today, -1), slot: 'after_breakfast', value: 136 },
    { date: shiftDate(today, -1), slot: 'after_lunch', value: 142 },
    { date: shiftDate(today, -1), slot: 'after_dinner', value: 124 },
    { date: shiftDate(today, -2), slot: 'morning', value: 102 },
    { date: shiftDate(today, -2), slot: 'after_lunch', value: 148 },
    { date: shiftDate(today, -3), slot: 'morning', value: 94 },
    { date: shiftDate(today, -3), slot: 'after_dinner', value: 130 },
    { date: shiftDate(today, -4), slot: 'after_breakfast', value: 138 },
    { date: shiftDate(today, -5), slot: 'morning', value: 99 },
    { date: shiftDate(today, -6), slot: 'after_lunch', value: 145 },
  ];

  const prevDates = getPrevMonthDates(today);
  sampleEntries.push(
    { date: prevDates[0], slot: 'morning', value: 96 },
    { date: prevDates[0], slot: 'after_lunch', value: 139 },
    { date: prevDates[1], slot: 'after_breakfast', value: 144 },
    { date: prevDates[2], slot: 'morning', value: 104 },
    { date: prevDates[3], slot: 'after_dinner', value: 128 }
  );

  let insertedCount = 0;
  for (const item of sampleEntries) {
    if (item.date >= today) continue;
    const res = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
      [userId, item.date, item.slot, item.value]
    );
    insertedCount += res.rowCount || 0;
  }

  return insertedCount;
}

async function seedDemoAccount(pool) {
  const email = 'demo@sweety.app';
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  let userId;

  if (existing.rows.length > 0) {
    userId = existing.rows[0].id;
  } else {
    const hash = await bcrypt.hash('demo1234', 10);
    const created = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id`,
      ['Demo Patient', email, hash]
    );
    userId = created.rows[0].id;
  }

  await seedSampleReadingsForUser(pool, userId);

  // Also ensure any existing user with 0 readings gets starter previous-date readings
  // when running `npm run db:seed` explicitly.
  const usersWithoutReadings = await pool.query(
    `SELECT u.id
     FROM users u
     LEFT JOIN readings r ON r.user_id = u.id
     GROUP BY u.id
     HAVING COUNT(r.id) = 0`
  );
  for (const row of usersWithoutReadings.rows) {
    await seedSampleReadingsForUser(pool, row.id);
  }
}

if (require.main === module) {
  const pool = createPool();
  initDatabase(pool)
    .then(() => seedDemoAccount(pool))
    .then(() => {
      console.log('Seeded demo account (demo@sweety.app / demo1234) and sample previous-date readings.');
      return pool.end();
    })
    .catch((err) => {
      console.error('Failed to seed database:', err);
      process.exit(1);
    });
}

module.exports = { seedSampleReadingsForUser, seedDemoAccount };
