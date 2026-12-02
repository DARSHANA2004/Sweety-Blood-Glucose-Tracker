const express = require('express');
const cors = require('cors');
const { createAuthRouter } = require('./routes/auth');
const { createReadingsRouter } = require('./routes/readings');
const { createReportsRouter } = require('./routes/reports');
const { getTodayDateString } = require('./utils/validation');
const { errorHandler } = require('./middleware/errorHandler');

function createApp({ pool, getToday = getTodayDateString } = {}) {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      credentials: false,
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'Sweety' });
  });

  app.use('/api/auth', createAuthRouter(pool));
  app.use('/api/readings', createReadingsRouter(pool, getToday));
  app.use('/api/reports', createReportsRouter(pool, getToday));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
