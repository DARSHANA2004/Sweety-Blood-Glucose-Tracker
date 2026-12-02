const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { createPool } = require('./pool');

async function initDatabase(pool) {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
}

if (require.main === module) {
  const pool = createPool();
  initDatabase(pool)
    .then(() => {
      console.log('Database schema initialized successfully.');
      return pool.end();
    })
    .catch((err) => {
      console.error('Failed to initialize database schema:', err);
      process.exit(1);
    });
}

module.exports = { initDatabase };
