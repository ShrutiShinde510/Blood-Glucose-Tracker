const SLOTS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const VALID_SLOT_KEYS = Object.keys(SLOTS);

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function validateReadingInput({ date, slot, value }) {
  if (!date || !isValidDateString(date)) {
    return 'Please enter a valid date.';
  }

  if (date > getTodayDateString()) {
    return 'Date cannot be in the future.';
  }

  if (!slot || !VALID_SLOT_KEYS.includes(slot)) {
    return 'Please select a valid time slot.';
  }

  if (value === undefined || value === null || String(value).trim() === '') {
    return 'Please enter a glucose value.';
  }

  const numericValue = Number(value);
  if (!Number.isInteger(numericValue) || numericValue < 40 || numericValue > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  return null;
}

function getDuplicateSlotMessage(slot) {
  const label = SLOTS[slot] || slot;
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  return `You already have ${article} ${label} reading for this date.`;
}

module.exports = {
  SLOTS,
  VALID_SLOT_KEYS,
  getTodayDateString,
  isValidDateString,
  validateReadingInput,
  getDuplicateSlotMessage,
};
