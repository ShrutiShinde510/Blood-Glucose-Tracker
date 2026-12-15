const test = require('node:test');
const assert = require('node:assert/strict');
const { getReportRanges, formatSummaryRow } = require('../src/utils/reportHelpers');

test('computes daily, month-to-date, and previous month ranges', () => {
  const ranges = getReportRanges('2026-10-15');

  assert.deepEqual(ranges.daily, {
    startDate: '2026-10-15',
    endDate: '2026-10-15',
  });
  assert.deepEqual(ranges.monthToDate, {
    startDate: '2026-10-01',
    endDate: '2026-10-15',
  });
  assert.deepEqual(ranges.monthly, {
    startDate: '2026-09-01',
    endDate: '2026-09-30',
  });
});

test('handles January rollover to December of previous year', () => {
  const ranges = getReportRanges('2026-01-10');

  assert.deepEqual(ranges.monthly, {
    startDate: '2025-12-01',
    endDate: '2025-12-31',
  });
});

test('handles leap year February in previous month', () => {
  const ranges = getReportRanges('2024-03-05');

  assert.deepEqual(ranges.monthly, {
    startDate: '2024-02-01',
    endDate: '2024-02-29',
  });
});

test('formats summary row with empty and populated results', () => {
  const range = { startDate: '2026-10-01', endDate: '2026-10-15' };

  assert.deepEqual(formatSummaryRow({ count: 0 }, range), {
    startDate: '2026-10-01',
    endDate: '2026-10-15',
    highest: null,
    lowest: null,
    average: null,
    count: 0,
  });

  assert.deepEqual(
    formatSummaryRow({ highest: 180, lowest: 92, average: '134.7', count: 3 }, range),
    {
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      highest: 180,
      lowest: 92,
      average: 134.7,
      count: 3,
    }
  );
});
