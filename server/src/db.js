const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err);
});

async function ensureSchema() {
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const migrationPath = path.resolve(__dirname, '../../database/002_doctor_role.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const migrationSql = fs.readFileSync(migrationPath, 'utf8');
  await pool.query(schemaSql);
  await pool.query(migrationSql);
}

module.exports = pool;
module.exports.ensureSchema = ensureSchema;
