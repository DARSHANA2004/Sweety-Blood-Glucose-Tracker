const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { isValidDateString } = require('../utils/validation');
const { buildReports } = require('../utils/reports');

function createReportsRouter(pool, getToday) {
  const router = express.Router();
  router.use(authenticateToken);

  router.get('/', async (req, res, next) => {
    try {
      const selectedDate = req.query.date || getToday();
      if (!isValidDateString(selectedDate)) {
        return res.status(400).json({ error: 'Please select a valid date.' });
      }

      const reports = await buildReports(pool, req.user.id, selectedDate);
      return res.json(reports);
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createReportsRouter };
