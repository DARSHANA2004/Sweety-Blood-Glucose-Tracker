const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { createPool } = require('./db/pool');
const { initDatabase } = require('./db/init');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT || 4000);

async function start() {
  const pool = createPool();
  await initDatabase(pool);

  const app = createApp({ pool });
  const server = app.listen(PORT, () => {
    console.log(`Sweety API listening on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use. Stop the other process holding it, ` +
          `or set a different PORT in server/.env.`
      );
      process.exit(1);
    }
    console.error('Failed to start Sweety API:', err);
    process.exit(1);
  });
}

start().catch((err) => {
  console.error('Failed to start Sweety API:', err);
  process.exit(1);
});
