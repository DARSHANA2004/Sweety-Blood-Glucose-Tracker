const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const {
  SLOT_BY_KEY,
  isValidDateString,
  getDuplicateSlotMessage,
  validateReadingInput,
  parsePagination,
} = require('../utils/validation');
const { normalizeDateValue, serializeReading } = require('../utils/reports');
const { seedSampleReadingsForUser } = require('../db/seed');

function sortReadings(readings) {
  return readings.sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    const orderA = SLOT_BY_KEY[a.slot]?.order ?? 99;
    const orderB = SLOT_BY_KEY[b.slot]?.order ?? 99;
    return orderA - orderB;
  });
}

function parseReadingId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function createReadingsRouter(pool, getToday) {
  const router = express.Router();
  router.use(authenticateToken);

  router.get('/', async (req, res, next) => {
    try {
      const { date } = req.query;

      const pagination = parsePagination(req.query);
      if (pagination.valid === false) {
        return res.status(400).json({ error: pagination.error });
      }

      // WHERE clause shared by the page query and the total-count query.
      const conditions = ['user_id = $1'];
      const whereParams = [req.user.id];

      if (date !== undefined) {
        if (!isValidDateString(date)) {
          return res.status(400).json({ error: 'Please select a valid date.' });
        }
        conditions.push('reading_date = $2');
        whereParams.push(date);
      }

      const where = conditions.join(' AND ');

      // Ordering lives in SQL so LIMIT/OFFSET slices the same sequence the
      // client would otherwise see: newest day first, then slot order.
      const ORDER_BY = `
        ORDER BY reading_date DESC,
                 CASE slot
                   WHEN 'morning' THEN 1
                   WHEN 'after_breakfast' THEN 2
                   WHEN 'after_lunch' THEN 3
                   WHEN 'after_dinner' THEN 4
                   ELSE 5
                 END ASC,
                 id ASC
      `;

      let queryText = `
        SELECT id, reading_date, slot, value, created_at, updated_at
        FROM readings
        WHERE ${where}
        ${ORDER_BY}
      `;
      const queryParams = [...whereParams];

      if (pagination.paginated) {
        queryParams.push(pagination.limit);
        const limitIndex = queryParams.length;
        queryParams.push((pagination.page - 1) * pagination.limit);
        const offsetIndex = queryParams.length;
        queryText += ` LIMIT $${limitIndex} OFFSET $${offsetIndex}`;
      }

      const result = await pool.query(queryText, queryParams);
      const readings = sortReadings(result.rows.map(serializeReading));

      if (!pagination.paginated) {
        return res.json({ readings });
      }

      const countResult = await pool.query(
        `SELECT COUNT(*) AS total FROM readings WHERE ${where}`,
        whereParams
      );
      const total = Number(countResult.rows[0].total) || 0;
      const totalPages = total === 0 ? 0 : Math.ceil(total / pagination.limit);

      return res.json({
        readings,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total,
          totalPages,
          hasPrev: pagination.page > 1,
          hasNext: pagination.page < totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/seed-demo', async (req, res, next) => {
    try {
      const inserted = await seedSampleReadingsForUser(pool, req.user.id, getToday());
      return res.json({ inserted });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const validation = validateReadingInput(req.body || {}, getToday());
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      const { date, slot, value } = validation.data;

      const existing = await pool.query(
        'SELECT id, slot FROM readings WHERE user_id = $1 AND reading_date = $2',
        [req.user.id, date]
      );

      if (existing.rows.length >= 4) {
        return res.status(400).json({ error: 'You can add only 4 readings per day.' });
      }

      if (existing.rows.some((row) => row.slot === slot)) {
        return res.status(409).json({ error: getDuplicateSlotMessage(slot) });
      }

      const inserted = await pool.query(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4)
         RETURNING id, reading_date, slot, value, created_at, updated_at`,
        [req.user.id, date, slot, value]
      );

      return res.status(201).json({ reading: serializeReading(inserted.rows[0]) });
    } catch (err) {
      if (err.code === '23505') {
        const slot = validateReadingInput(req.body || {}, getToday()).data?.slot;
        return res.status(409).json({ error: getDuplicateSlotMessage(slot) });
      }
      return next(err);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const id = parseReadingId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: 'Invalid reading id.' });
      }

      const existingReadingResult = await pool.query(
        `SELECT id, reading_date, slot, value
         FROM readings
         WHERE id = $1 AND user_id = $2`,
        [id, req.user.id]
      );

      if (existingReadingResult.rows.length === 0) {
        return res.status(404).json({ error: 'Reading not found.' });
      }

      const existingReading = existingReadingResult.rows[0];
      const existingDate = normalizeDateValue(existingReading.reading_date);

      const validation = validateReadingInput(req.body || {}, getToday());
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      const { date, slot, value } = validation.data;

      const dayReadingsResult = await pool.query(
        `SELECT id, slot
         FROM readings
         WHERE user_id = $1 AND reading_date = $2 AND id <> $3`,
        [req.user.id, date, id]
      );

      if (date !== existingDate && dayReadingsResult.rows.length >= 4) {
        return res.status(400).json({ error: 'You can add only 4 readings per day.' });
      }

      if (dayReadingsResult.rows.some((row) => row.slot === slot)) {
        return res.status(409).json({ error: getDuplicateSlotMessage(slot) });
      }

      const updated = await pool.query(
        `UPDATE readings
         SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
         WHERE id = $4 AND user_id = $5
         RETURNING id, reading_date, slot, value, created_at, updated_at`,
        [date, slot, value, id, req.user.id]
      );

      return res.json({ reading: serializeReading(updated.rows[0]) });
    } catch (err) {
      if (err.code === '23505') {
        const slot = validateReadingInput(req.body || {}, getToday()).data?.slot;
        return res.status(409).json({ error: getDuplicateSlotMessage(slot) });
      }
      return next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const id = parseReadingId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: 'Invalid reading id.' });
      }

      const deleted = await pool.query(
        'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, req.user.id]
      );

      if (deleted.rows.length === 0) {
        return res.status(404).json({ error: 'Reading not found.' });
      }

      return res.json({ deletedId: id });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createReadingsRouter };
