import { SLOT_OPTIONS, getGlucoseStatus } from '../constants/slots';

export default function TodayProgress({ readings }) {
  const bySlot = {};
  for (const item of readings) {
    bySlot[item.slot] = item;
  }

  const loggedCount = readings.length;

  return (
    <div className="card today-card">
      <div className="section-header" style={{ marginBottom: 12 }}>
        <div>
          <h2 style={{ marginBottom: 2 }}>Today&apos;s Log</h2>
          <span className="muted-text">
            {loggedCount} of 4 daily readings recorded
          </span>
        </div>
        <span className="progress-pill">{loggedCount}/4</span>
      </div>

      <div className="today-slots-grid">
        {SLOT_OPTIONS.map((slot) => {
          const entry = bySlot[slot.value];
          const status = entry ? getGlucoseStatus(entry.value) : null;

          return (
            <div
              key={slot.value}
              className={`slot-tile ${entry ? 'slot-tile-filled' : ''}`}
            >
              <span className="slot-tile-label">{slot.label}</span>
              {entry ? (
                <div className="slot-tile-value-row">
                  <strong>{entry.value} mg/dl</strong>
                  <span className={`badge ${status.className}`}>
                    {status.label}
                  </span>
                </div>
              ) : (
                <span className="slot-tile-empty">Not logged</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
