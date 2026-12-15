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

module.exports = {
  getReportRanges,
  formatSummaryRow,
};
