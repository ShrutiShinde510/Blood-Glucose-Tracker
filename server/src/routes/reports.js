const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const { getTodayDateString, isValidDateString } = require('../utils/readingValidation');
const { fetchUserReports } = require('../utils/reportHelpers');

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const selectedDate = req.query.date || getTodayDateString();
    if (!isValidDateString(selectedDate)) {
      return res.status(400).json({ message: 'Please provide a valid date (YYYY-MM-DD).' });
    }

    const report = await fetchUserReports(pool, req.user.id, selectedDate);
    return res.json(report);
  } catch (err) {
    console.error('Get reports error:', err);
    return res.status(500).json({ message: 'Failed to generate reports.' });
  }
});

module.exports = router;
