const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const { getTodayDateString, isValidDateString } = require('../utils/readingValidation');
const { fetchUserReports } = require('../utils/reportHelpers');

const router = express.Router();

router.use(requireAuth);

function requireDoctor(req, res, next) {
  if (req.user.role !== 'doctor') {
    return res.status(403).json({ message: 'Doctor access required.' });
  }
  return next();
}

router.use(requireDoctor);

router.get('/patients', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email
       FROM users u
       INNER JOIN doctor_patients dp ON dp.patient_id = u.id
       WHERE dp.doctor_id = $1
       ORDER BY u.name ASC`,
      [req.user.id]
    );

    return res.json({ patients: result.rows });
  } catch (err) {
    console.error('Get doctor patients error:', err);
    return res.status(500).json({ message: 'Failed to load assigned patients.' });
  }
});

router.get('/patients/:patientId/reports', async (req, res) => {
  try {
    const patientId = Number(req.params.patientId);
    if (!Number.isInteger(patientId) || patientId <= 0) {
      return res.status(400).json({ message: 'Invalid patient ID.' });
    }

    const assignment = await pool.query(
      'SELECT 1 FROM doctor_patients WHERE doctor_id = $1 AND patient_id = $2',
      [req.user.id, patientId]
    );
    if (assignment.rows.length === 0) {
      return res.status(404).json({ message: 'Patient not found or not assigned to you.' });
    }

    const selectedDate = req.query.date || getTodayDateString();
    if (!isValidDateString(selectedDate)) {
      return res.status(400).json({ message: 'Please provide a valid date (YYYY-MM-DD).' });
    }

    const report = await fetchUserReports(pool, patientId, selectedDate);
    return res.json(report);
  } catch (err) {
    console.error('Get patient report error:', err);
    return res.status(500).json({ message: 'Failed to generate patient report.' });
  }
});

module.exports = router;
