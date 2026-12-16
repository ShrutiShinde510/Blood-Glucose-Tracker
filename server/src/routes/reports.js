const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const { getTodayDateString, isValidDateString } = require('../utils/readingValidation');
const { getReportRanges, formatSummaryRow } = require('../utils/reportHelpers');

const router = express.Router();

router.use(requireAuth);

const SUMMARY_SQL = `
  SELECT
    MAX(value) AS highest,
    MIN(value) AS lowest,
    ROUND(AVG(value), 1) AS average,
    COUNT(*)::int AS count
  FROM readings
  WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3
`;

const SLOT_ORDER_SQL = `
  CASE slot
    WHEN 'morning_fasting' THEN 1
    WHEN 'after_breakfast' THEN 2
    WHEN 'after_lunch' THEN 3
    WHEN 'after_dinner' THEN 4
    ELSE 5
  END
`;

router.get('/', async (req, res) => {
  try {
    const selectedDate = req.query.date || getTodayDateString();
    if (!isValidDateString(selectedDate)) {
      return res.status(400).json({ message: 'Please provide a valid date (YYYY-MM-DD).' });
    }

    const ranges = getReportRanges(selectedDate);

    const [
      dailySummaryRes,
      dailyReadingsRes,
      mtdSummaryRes,
      mtdReadingsRes,
      monthlySummaryRes,
    ] = await Promise.all([
      pool.query(SUMMARY_SQL, [req.user.id, ranges.daily.startDate, ranges.daily.endDate]),
      pool.query(
        `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, slot, value
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY ${SLOT_ORDER_SQL} ASC`,
        [req.user.id, selectedDate]
      ),
      pool.query(SUMMARY_SQL, [
        req.user.id,
        ranges.monthToDate.startDate,
        ranges.monthToDate.endDate,
      ]),
      pool.query(
        `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, slot, value
         FROM readings
         WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3
         ORDER BY reading_date ASC, ${SLOT_ORDER_SQL} ASC`,
        [req.user.id, ranges.monthToDate.startDate, ranges.monthToDate.endDate]
      ),
      pool.query(SUMMARY_SQL, [
        req.user.id,
        ranges.monthly.startDate,
        ranges.monthly.endDate,
      ]),
    ]);

    return res.json({
      date: selectedDate,
      daily: {
        ...formatSummaryRow(dailySummaryRes.rows[0], ranges.daily),
        readings: dailyReadingsRes.rows,
      },
      monthToDate: {
        ...formatSummaryRow(mtdSummaryRes.rows[0], ranges.monthToDate),
        readings: mtdReadingsRes.rows,
      },
      monthly: formatSummaryRow(monthlySummaryRes.rows[0], ranges.monthly),
    });
  } catch (err) {
    console.error('Get reports error:', err);
    return res.status(500).json({ message: 'Failed to generate reports.' });
  }
});

module.exports = router;
