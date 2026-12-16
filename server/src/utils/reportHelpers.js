function formatDateParts(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getReportRanges(selectedDate) {
  const [year, month] = selectedDate.split('-').map(Number);

  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevMonthLastDay = new Date(prevYear, prevMonth, 0).getDate();

  return {
    daily: {
      startDate: selectedDate,
      endDate: selectedDate,
    },
    monthToDate: {
      startDate: formatDateParts(year, month, 1),
      endDate: selectedDate,
    },
    monthly: {
      startDate: formatDateParts(prevYear, prevMonth, 1),
      endDate: formatDateParts(prevYear, prevMonth, prevMonthLastDay),
    },
  };
}

function formatSummaryRow(row, range) {
  const count = Number(row.count || 0);
  if (count === 0) {
    return {
      startDate: range.startDate,
      endDate: range.endDate,
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  return {
    startDate: range.startDate,
    endDate: range.endDate,
    highest: Number(row.highest),
    lowest: Number(row.lowest),
    average: Number(row.average),
    count,
  };
}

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

async function fetchUserReports(pool, userId, selectedDate) {
  const ranges = getReportRanges(selectedDate);

  const [
    dailySummaryRes,
    dailyReadingsRes,
    mtdSummaryRes,
    mtdReadingsRes,
    monthlySummaryRes,
  ] = await Promise.all([
    pool.query(SUMMARY_SQL, [userId, ranges.daily.startDate, ranges.daily.endDate]),
    pool.query(
      `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, slot, value
       FROM readings
       WHERE user_id = $1 AND reading_date = $2
       ORDER BY ${SLOT_ORDER_SQL} ASC`,
      [userId, selectedDate]
    ),
    pool.query(SUMMARY_SQL, [
      userId,
      ranges.monthToDate.startDate,
      ranges.monthToDate.endDate,
    ]),
    pool.query(
      `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, slot, value
       FROM readings
       WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3
       ORDER BY reading_date ASC, ${SLOT_ORDER_SQL} ASC`,
      [userId, ranges.monthToDate.startDate, ranges.monthToDate.endDate]
    ),
    pool.query(SUMMARY_SQL, [
      userId,
      ranges.monthly.startDate,
      ranges.monthly.endDate,
    ]),
  ]);

  return {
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
  };
}

module.exports = {
  getReportRanges,
  formatSummaryRow,
  fetchUserReports,
};
