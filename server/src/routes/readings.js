const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const {
  validateReadingInput,
  getDuplicateSlotMessage,
} = require('../utils/readingValidation');

const router = express.Router();

router.use(requireAuth);

const SLOT_ORDER_SQL = `
  CASE slot
    WHEN 'morning_fasting' THEN 1
    WHEN 'after_breakfast' THEN 2
    WHEN 'after_lunch' THEN 3
    WHEN 'after_dinner' THEN 4
    ELSE 5
  END
`;

const SELECT_READING_FIELDS = `
  id,
  user_id,
  TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
  slot,
  value,
  created_at,
  updated_at
`;

router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    const params = [req.user.id];
    let query = `SELECT ${SELECT_READING_FIELDS} FROM readings WHERE user_id = $1`;

    if (date) {
      query += ' AND reading_date = $2';
      params.push(date);
    }

    query += ` ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC`;

    const result = await pool.query(query, params);
    return res.json({ readings: result.rows });
  } catch (err) {
    console.error('Get readings error:', err);
    return res.status(500).json({ message: 'Failed to fetch readings.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { date, slot, value } = req.body;
    const error = validateReadingInput({ date, slot, value });
    if (error) {
      return res.status(400).json({ message: error });
    }

    const numericValue = Number(value);

    const existingForDay = await pool.query(
      'SELECT id, slot FROM readings WHERE user_id = $1 AND reading_date = $2',
      [req.user.id, date]
    );

    if (existingForDay.rows.length >= 4) {
      return res.status(400).json({ message: 'You can add only 4 readings per day.' });
    }

    const slotTaken = existingForDay.rows.some((row) => row.slot === slot);
    if (slotTaken) {
      return res.status(400).json({ message: getDuplicateSlotMessage(slot) });
    }

    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING ${SELECT_READING_FIELDS}`,
      [req.user.id, date, slot, numericValue]
    );

    return res.status(201).json({ reading: result.rows[0] });
  } catch (err) {
    console.error('Create reading error:', err);
    return res.status(500).json({ message: 'Failed to save reading.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const readingId = Number(req.params.id);
    if (!Number.isInteger(readingId) || readingId <= 0) {
      return res.status(400).json({ message: 'Invalid reading ID.' });
    }

    const existing = await pool.query(
      'SELECT id FROM readings WHERE id = $1 AND user_id = $2',
      [readingId, req.user.id]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Reading not found.' });
    }

    const { date, slot, value } = req.body;
    const error = validateReadingInput({ date, slot, value });
    if (error) {
      return res.status(400).json({ message: error });
    }

    const numericValue = Number(value);

    const othersForDay = await pool.query(
      'SELECT id, slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
      [req.user.id, date, readingId]
    );

    if (othersForDay.rows.length >= 4) {
      return res.status(400).json({ message: 'You can add only 4 readings per day.' });
    }

    const slotTaken = othersForDay.rows.some((row) => row.slot === slot);
    if (slotTaken) {
      return res.status(400).json({ message: getDuplicateSlotMessage(slot) });
    }

    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1, slot = $2, value = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING ${SELECT_READING_FIELDS}`,
      [date, slot, numericValue, readingId, req.user.id]
    );

    return res.json({ reading: result.rows[0] });
  } catch (err) {
    console.error('Update reading error:', err);
    return res.status(500).json({ message: 'Failed to update reading.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const readingId = Number(req.params.id);
    if (!Number.isInteger(readingId) || readingId <= 0) {
      return res.status(400).json({ message: 'Invalid reading ID.' });
    }

    const result = await pool.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [readingId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Reading not found.' });
    }

    return res.json({ message: 'Reading deleted.' });
  } catch (err) {
    console.error('Delete reading error:', err);
    return res.status(500).json({ message: 'Failed to delete reading.' });
  }
});

module.exports = router;
