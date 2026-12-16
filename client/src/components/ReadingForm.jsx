import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { SLOT_OPTIONS, getTodayDateString } from '../constants/slots';

export default function ReadingForm({ editingReading, onSaved, onCancelEdit }) {
  const [date, setDate] = useState(getTodayDateString());
  const [slot, setSlot] = useState('morning_fasting');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingReading) {
      setDate(editingReading.date);
      setSlot(editingReading.slot);
      setValue(String(editingReading.value));
      setError('');
    } else {
      setDate(getTodayDateString());
      setSlot('morning_fasting');
      setValue('');
      setError('');
    }
  }, [editingReading]);

  function validateForm() {
    if (!date) {
      return 'Please select a date.';
    }
    if (date > getTodayDateString()) {
      return 'Date cannot be in the future.';
    }
    if (String(value).trim() === '') {
      return 'Please enter a glucose value.';
    }

    const num = Number(value);
    if (!Number.isInteger(num) || num < 40 || num > 600) {
      return 'Value must be between 40 and 600 mg/dl.';
    }

    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSaving(true);

    try {
      const payload = {
        date,
        slot,
        value: Number(value),
      };

      if (editingReading) {
        await apiRequest(`/api/readings/${editingReading.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/readings', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setValue('');
      }

      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card">
      <h2>{editingReading ? 'Edit Reading' : 'Add Glucose Reading'}</h2>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate autoComplete="off">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="reading-date">Date</label>
            <input
              id="reading-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reading-slot">Time Slot</label>
            <select
              id="reading-slot"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
            >
              {SLOT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reading-value">Glucose (mg/dl)</label>
            <input
              id="reading-value"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 110"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingReading
              ? 'Update Reading'
              : 'Add Reading'}
          </button>

          {editingReading && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
