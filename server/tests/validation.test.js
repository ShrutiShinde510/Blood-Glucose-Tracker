const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateReadingInput,
  getDuplicateSlotMessage,
  getTodayDateString,
} = require('../src/utils/readingValidation');

test('requires glucose value', () => {
  const today = getTodayDateString();
  assert.equal(
    validateReadingInput({ date: today, slot: 'morning_fasting', value: '' }),
    'Please enter a glucose value.'
  );
  assert.equal(
    validateReadingInput({ date: today, slot: 'morning_fasting', value: null }),
    'Please enter a glucose value.'
  );
});

test('requires whole number between 40 and 600', () => {
  const today = getTodayDateString();
  assert.equal(
    validateReadingInput({ date: today, slot: 'morning_fasting', value: 39 }),
    'Value must be between 40 and 600 mg/dl.'
  );
  assert.equal(
    validateReadingInput({ date: today, slot: 'morning_fasting', value: 601 }),
    'Value must be between 40 and 600 mg/dl.'
  );
  assert.equal(
    validateReadingInput({ date: today, slot: 'morning_fasting', value: 112.5 }),
    'Value must be between 40 and 600 mg/dl.'
  );
  assert.equal(
    validateReadingInput({ date: today, slot: 'morning_fasting', value: 40 }),
    null
  );
  assert.equal(
    validateReadingInput({ date: today, slot: 'morning_fasting', value: 600 }),
    null
  );
});

test('rejects future dates', () => {
  const future = new Date();
  future.setDate(future.getDate() + 2);
  const year = future.getFullYear();
  const month = String(future.getMonth() + 1).padStart(2, '0');
  const day = String(future.getDate()).padStart(2, '0');
  const futureStr = `${year}-${month}-${day}`;

  assert.equal(
    validateReadingInput({ date: futureStr, slot: 'after_lunch', value: 120 }),
    'Date cannot be in the future.'
  );
});

test('formats duplicate slot error message clearly', () => {
  assert.equal(
    getDuplicateSlotMessage('after_lunch'),
    'You already have an After lunch reading for this date.'
  );
  assert.equal(
    getDuplicateSlotMessage('morning_fasting'),
    'You already have a Morning (fasting) reading for this date.'
  );
});
