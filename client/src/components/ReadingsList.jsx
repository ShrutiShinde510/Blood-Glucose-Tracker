import { SLOT_LABELS, formatDisplayDate, getGlucoseStatus } from '../constants/slots';

export default function ReadingsList({
  readings,
  loading,
  filterDate,
  onFilterDateChange,
  onEdit,
  onDelete,
}) {
  return (
    <div className="card">
      <div className="section-header">
        <h2>Your Readings</h2>
        <div className="filter-group">
          <input
            type="date"
            aria-label="Filter by date"
            value={filterDate}
            onChange={(e) => onFilterDateChange(e.target.value)}
          />
          {filterDate && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onFilterDateChange('')}
            >
              Show All
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="muted-text">Loading readings...</p>
      ) : readings.length === 0 ? (
        <p className="muted-text">
          {filterDate
            ? `No readings recorded for ${formatDisplayDate(filterDate)}.`
            : 'No readings yet. Add your first blood glucose reading above.'}
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="readings-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Value</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((reading) => {
                const status = getGlucoseStatus(reading.value);
                return (
                  <tr key={reading.id}>
                    <td>{formatDisplayDate(reading.date)}</td>
                    <td>{SLOT_LABELS[reading.slot] || reading.slot}</td>
                    <td>
                      <strong>{reading.value}</strong> mg/dl{' '}
                      <span className={`badge ${status.className}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEdit(reading)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(reading.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
