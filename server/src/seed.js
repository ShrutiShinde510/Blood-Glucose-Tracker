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

async function seed() {
  try {
    const demoName = 'Demo Patient';
    const demoEmail = 'demo@sweety.app';
    const demoPassword = 'password123';

    const passwordHash = await bcrypt.hash(demoPassword, 10);

    let userResult = await pool.query('SELECT id FROM users WHERE email = $1', [demoEmail]);
    let userId;

    if (userResult.rows.length > 0) {
      userId = userResult.rows[0].id;
      await pool.query('DELETE FROM readings WHERE user_id = $1', [userId]);
    } else {
      userResult = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
        [demoName, demoEmail, passwordHash]
      );
      userId = userResult.rows[0].id;
    }

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const earlierThisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const prevMonthDay1 = new Date(today.getFullYear(), today.getMonth() - 1, 5);
    const prevMonthDay2 = new Date(today.getFullYear(), today.getMonth() - 1, 18);

    const sampleReadings = [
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
    ];

    for (const item of sampleReadings) {
      await pool.query(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, slot) DO UPDATE SET value = EXCLUDED.value`,
        [userId, item.date, item.slot, item.value]
      );
    }

    console.log('Seed complete!');
    console.log(`Demo login -> email: ${demoEmail} | password: ${demoPassword}`);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
