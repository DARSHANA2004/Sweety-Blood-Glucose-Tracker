const { Pool, types } = require('pg');

// Return PostgreSQL DATE values (OID 1082) as raw 'YYYY-MM-DD' strings
// so timezone offsets never shift a reading's calendar date.
types.setTypeParser(1082, (value) => value);

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    return new Pool({ connectionString });
  }

  return new Pool({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    database: process.env.PGDATABASE || 'sweety',
  });
}

module.exports = { createPool };
