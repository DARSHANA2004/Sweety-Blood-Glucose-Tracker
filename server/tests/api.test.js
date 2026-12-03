const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const { newDb } = require('pg-mem');
const { createApp } = require('../src/app');

const schemaSql = fs.readFileSync(
  path.join(__dirname, '../src/db/schema.sql'),
  'utf8'
);

function createTestServer(fixedToday = '2026-10-15') {
  const db = newDb();
  db.public.none(schemaSql);
  const { Pool } = db.adapters.createPg();
  const pool = new Pool();
  const app = createApp({ pool, getToday: () => fixedToday });
  return { app, pool };
}

async function registerAndLogin(app, { name, email, password }) {
  const regRes = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password });
  assert.equal(regRes.status, 201);

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  assert.equal(loginRes.status, 200);
  return { token: loginRes.body.token, user: loginRes.body.user };
}

describe('Sweety API integration tests', () => {
  let app;
  let pool;

  beforeEach(() => {
    const setup = createTestServer('2026-10-15');
    app = setup.app;
    pool = setup.pool;
  });

  it('registers users with bcrypt-hashed passwords and isolates readings per user', async () => {
    const alice = await registerAndLogin(app, {
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });
    const bob = await registerAndLogin(app, {
      name: 'Bob',
      email: 'bob@example.com',
      password: 'password456',
    });

    const dbUsers = await pool.query(
      'SELECT email, password_hash FROM users WHERE email = $1',
      ['alice@example.com']
    );
    assert.equal(dbUsers.rows.length, 1);
    assert.notEqual(dbUsers.rows[0].password_hash, 'password123');
    assert.ok(dbUsers.rows[0].password_hash.startsWith('$2'));

    const created = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${alice.token}`)
      .send({ date: '2026-10-15', slot: 'morning', value: 105 });
    assert.equal(created.status, 201);
    const readingId = created.body.reading.id;

    // Bob cannot see, update, or delete Alice's reading
    const bobList = await request(app)
      .get('/api/readings')
      .set('Authorization', `Bearer ${bob.token}`);
    assert.equal(bobList.status, 200);
    assert.equal(bobList.body.readings.length, 0);

    const bobUpdate = await request(app)
      .put(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${bob.token}`)
      .send({ date: '2026-10-15', slot: 'morning', value: 120 });
    assert.equal(bobUpdate.status, 404);

    const bobDelete = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${bob.token}`);
    assert.equal(bobDelete.status, 404);
  });

  it('enforces all 5 reading validation rules with clear error messages', async () => {
    const { token } = await registerAndLogin(app, {
      name: 'Maya',
      email: 'maya@example.com',
      password: 'secret123',
    });

    // 1. Value required
    const missingVal = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'morning', value: '' });
    assert.equal(missingVal.status, 400);
    assert.equal(missingVal.body.error, 'Please enter a glucose value.');

    // 2. Whole number between 40 and 600
    const badVal = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'morning', value: 700 });
    assert.equal(badVal.status, 400);
    assert.equal(badVal.body.error, 'Value must be between 40 and 600 mg/dl.');

    // 3. Future date
    const futureDate = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-16', slot: 'morning', value: 110 });
    assert.equal(futureDate.status, 400);
    assert.equal(futureDate.body.error, 'Date cannot be in the future.');

    // Add 1 reading in after_lunch
    const lunch = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'after_lunch', value: 145 });
    assert.equal(lunch.status, 201);

    // 4. Only one reading per slot per day
    const dupSlot = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'after_lunch', value: 150 });
    assert.equal(dupSlot.status, 409);
    assert.equal(
      dupSlot.body.error,
      'You already have an After lunch reading for this date.'
    );

    // Fill remaining 3 slots
    for (const [slot, value] of [
      ['morning', 98],
      ['after_breakfast', 132],
      ['after_dinner', 125],
    ]) {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: '2026-10-15', slot, value });
      assert.equal(res.status, 201);
    }

    // 5. Maximum 4 readings per day
    const fifth = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'morning', value: 101 });
    assert.equal(fifth.status, 400);
    assert.equal(fifth.body.error, 'You can add only 4 readings per day.');
  });

  it('supports editing, deleting, and generating accurate Daily, MTD, and Monthly reports', async () => {
    const { token } = await registerAndLogin(app, {
      name: 'Sam',
      email: 'sam@example.com',
      password: 'secret123',
    });

    // Previous month (September 2026)
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-09-01', slot: 'morning', value: 90 });
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-09-30', slot: 'after_dinner', value: 161 });

    // Early October 2026
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-01', slot: 'morning', value: 100 });

    // Selected date: 2026-10-15
    const r1 = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'after_dinner', value: 140 });
    const r2 = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'morning', value: 95 });

    // Edit r1 value
    const editRes = await request(app)
      .put(`/api/readings/${r1.body.reading.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'after_dinner', value: 150 });
    assert.equal(editRes.status, 200);
    assert.equal(editRes.body.reading.value, 150);

    const reportsRes = await request(app)
      .get('/api/reports?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(reportsRes.status, 200);

    const { daily, monthToDate, monthly } = reportsRes.body;

    // Daily: 95, 150 -> avg 122.5, sorted morning then after_dinner
    assert.equal(daily.label, '15 Oct 2026');
    assert.equal(daily.count, 2);
    assert.equal(daily.highest, 150);
    assert.equal(daily.lowest, 95);
    assert.equal(daily.average, 122.5);
    assert.deepEqual(
      daily.readings.map((r) => r.slot),
      ['morning', 'after_dinner']
    );

    // Month-to-date: 100, 95, 150 -> avg 115
    assert.equal(monthToDate.label, '1 Oct – 15 Oct 2026');
    assert.equal(monthToDate.count, 3);
    assert.equal(monthToDate.highest, 150);
    assert.equal(monthToDate.lowest, 95);
    assert.equal(monthToDate.average, 115);

    // Monthly (Sep 2026): 90, 161 -> avg 125.5
    assert.equal(monthly.label, '1 Sep – 30 Sep 2026');
    assert.equal(monthly.count, 2);
    assert.equal(monthly.highest, 161);
    assert.equal(monthly.lowest, 90);
    assert.equal(monthly.average, 125.5);

    // Delete r2 and verify empty check on a blank month
    const delRes = await request(app)
      .delete(`/api/readings/${r2.body.reading.id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const emptyReport = await request(app)
      .get('/api/reports?date=2026-05-10')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(emptyReport.status, 200);
    assert.equal(emptyReport.body.daily.count, 0);
    assert.equal(emptyReport.body.daily.average, null);
    assert.deepEqual(emptyReport.body.daily.readings, []);
  });

  it('paginates GET /readings with ?page=&limit= and validates both', async () => {
    const { token } = await registerAndLogin(app, {
      name: 'Pia',
      email: 'pia@example.com',
      password: 'secret123',
    });

    const seed = [
      ['2026-10-15', 'morning', 100],
      ['2026-10-15', 'after_lunch', 140],
      ['2026-10-14', 'morning', 101],
      ['2026-10-13', 'morning', 102],
      ['2026-10-12', 'morning', 103],
      ['2026-10-11', 'morning', 104],
    ];
    for (const [date, slot, value] of seed) {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date, slot, value });
      assert.equal(res.status, 201);
    }

    // No pagination params -> original behaviour: every reading, no metadata
    const all = await request(app)
      .get('/api/readings')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(all.status, 200);
    assert.equal(all.body.readings.length, 6);
    assert.equal(all.body.pagination, undefined);

    // Page 1 of 3: newest day first, slots in order within a day
    const page1 = await request(app)
      .get('/api/readings?page=1&limit=2')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(page1.status, 200);
    assert.deepEqual(
      page1.body.readings.map((r) => [r.date, r.slot]),
      [
        ['2026-10-15', 'morning'],
        ['2026-10-15', 'after_lunch'],
      ]
    );
    assert.deepEqual(page1.body.pagination, {
      page: 1,
      limit: 2,
      total: 6,
      totalPages: 3,
      hasPrev: false,
      hasNext: true,
    });

    const page2 = await request(app)
      .get('/api/readings?page=2&limit=2')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(page2.status, 200);
    assert.deepEqual(
      page2.body.readings.map((r) => r.date),
      ['2026-10-14', '2026-10-13']
    );
    assert.equal(page2.body.pagination.hasPrev, true);
    assert.equal(page2.body.pagination.hasNext, true);

    const page3 = await request(app)
      .get('/api/readings?page=3&limit=2')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(page3.status, 200);
    assert.equal(page3.body.readings.length, 2);
    assert.equal(page3.body.pagination.hasNext, false);

    // Past the end: empty page, but the totals stay truthful
    const page4 = await request(app)
      .get('/api/readings?page=4&limit=2')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(page4.status, 200);
    assert.deepEqual(page4.body.readings, []);
    assert.equal(page4.body.pagination.total, 6);
    assert.equal(page4.body.pagination.totalPages, 3);
    assert.equal(page4.body.pagination.hasPrev, true);
    assert.equal(page4.body.pagination.hasNext, false);

    // `page` on its own falls back to the default limit of 20
    const defaultLimit = await request(app)
      .get('/api/readings?page=1')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(defaultLimit.status, 200);
    assert.equal(defaultLimit.body.pagination.limit, 20);
    assert.equal(defaultLimit.body.readings.length, 6);

    // The date filter composes with pagination and is counted separately
    const filtered = await request(app)
      .get('/api/readings?date=2026-10-15&page=1&limit=1')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.readings.length, 1);
    assert.equal(filtered.body.pagination.total, 2);
    assert.equal(filtered.body.pagination.totalPages, 2);

    // Invalid inputs get a clear message instead of a 500
    const badInputs = [
      ['page=0', 'Page must be a whole number of at least 1.'],
      ['page=abc', 'Page must be a whole number of at least 1.'],
      ['page=1.5', 'Page must be a whole number of at least 1.'],
      ['limit=0', 'Limit must be a whole number between 1 and 100.'],
      ['limit=101', 'Limit must be a whole number between 1 and 100.'],
      ['limit=half', 'Limit must be a whole number between 1 and 100.'],
    ];
    for (const [query, message] of badInputs) {
      const res = await request(app)
        .get(`/api/readings?${query}`)
        .set('Authorization', `Bearer ${token}`);
      assert.equal(res.status, 400, `expected 400 for ${query}`);
      assert.equal(res.body.error, message);
    }
  });
});
