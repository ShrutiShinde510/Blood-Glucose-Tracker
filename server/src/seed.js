const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const pool = require('./db');

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function upsertUser(name, email, passwordHash, role) {
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    const id = existing.rows[0].id;
    await pool.query('UPDATE users SET name = $1, role = $2 WHERE id = $3', [name, role, id]);
    return id;
  }

  const inserted = await pool.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
    [name, email, passwordHash, role]
  );
  return inserted.rows[0].id;
}

async function seedReadingsForUser(userId, readings) {
  await pool.query('DELETE FROM readings WHERE user_id = $1', [userId]);

  for (const item of readings) {
    await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, reading_date, slot) DO UPDATE SET value = EXCLUDED.value`,
      [userId, item.date, item.slot, item.value]
    );
  }
}

async function seed() {
  try {
    const schemaSql = fs.readFileSync(
      path.resolve(__dirname, '../../database/schema.sql'),
      'utf8'
    );
    const migrationSql = fs.readFileSync(
      path.resolve(__dirname, '../../database/002_doctor_role.sql'),
      'utf8'
    );
    await pool.query(schemaSql);
    await pool.query(migrationSql);

    const demoPassword = 'password123';
    const passwordHash = await bcrypt.hash(demoPassword, 10);

    const patient1Id = await upsertUser('Demo Patient', 'demo@sweety.app', passwordHash, 'patient');
    const patient2Id = await upsertUser('Ravi Kumar', 'ravi@sweety.app', passwordHash, 'patient');
    const doctorId = await upsertUser('Dr. Meera Nair', 'doctor@sweety.app', passwordHash, 'doctor');

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const earlierThisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const prevMonthDay1 = new Date(today.getFullYear(), today.getMonth() - 1, 5);
    const prevMonthDay2 = new Date(today.getFullYear(), today.getMonth() - 1, 18);

    await seedReadingsForUser(patient1Id, [
      { date: formatDate(today), slot: 'morning_fasting', value: 98 },
      { date: formatDate(today), slot: 'after_breakfast', value: 138 },
      { date: formatDate(today), slot: 'after_lunch', value: 152 },
      { date: formatDate(yesterday), slot: 'morning_fasting', value: 102 },
      { date: formatDate(yesterday), slot: 'after_breakfast', value: 144 },
      { date: formatDate(yesterday), slot: 'after_lunch', value: 160 },
      { date: formatDate(yesterday), slot: 'after_dinner', value: 134 },
      { date: formatDate(earlierThisMonth), slot: 'morning_fasting', value: 94 },
      { date: formatDate(earlierThisMonth), slot: 'after_dinner', value: 129 },
      { date: formatDate(prevMonthDay1), slot: 'morning_fasting', value: 105 },
      { date: formatDate(prevMonthDay1), slot: 'after_lunch', value: 168 },
      { date: formatDate(prevMonthDay2), slot: 'morning_fasting', value: 100 },
      { date: formatDate(prevMonthDay2), slot: 'after_dinner', value: 142 },
    ]);

    await seedReadingsForUser(patient2Id, [
      { date: formatDate(today), slot: 'morning_fasting', value: 112 },
      { date: formatDate(today), slot: 'after_lunch', value: 174 },
      { date: formatDate(yesterday), slot: 'morning_fasting', value: 108 },
      { date: formatDate(yesterday), slot: 'after_dinner', value: 149 },
      { date: formatDate(prevMonthDay1), slot: 'morning_fasting', value: 115 },
    ]);

    await pool.query(
      `INSERT INTO doctor_patients (doctor_id, patient_id)
       VALUES ($1, $2), ($1, $3)
       ON CONFLICT DO NOTHING`,
      [doctorId, patient1Id, patient2Id]
    );

    console.log('Seed complete!');
    console.log('Patient login -> email: demo@sweety.app | password: password123');
    console.log('Doctor login  -> email: doctor@sweety.app | password: password123');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
