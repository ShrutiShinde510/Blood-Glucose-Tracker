import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api';
import {
  SLOT_LABELS,
  formatDisplayDate,
  getGlucoseStatus,
  getTodayDateString,
} from '../constants/slots';
import MonthlyChart from './MonthlyChart';

function ReportCard({ title, subtitle, summary }) {
  return (
    <div className="report-card">
      <div className="report-card-header">
        <h3>{title}</h3>
        <span className="muted-text">{subtitle}</span>
      </div>

      {!summary || summary.count === 0 ? (
        <p className="empty-state">No readings recorded for this period.</p>
      ) : (
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Highest</span>
            <span className="stat-value">{summary.highest} mg/dl</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Lowest</span>
            <span className="stat-value">{summary.lowest} mg/dl</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Average</span>
            <span className="stat-value">
              {Number(summary.average).toFixed(1)} mg/dl
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Readings</span>
            <span className="stat-value">{summary.count}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ReportsSection({
  refreshKey = 0,
  endpoint = '/api/reports',
  title = 'Reports',
}) {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(
        `${endpoint}?date=${encodeURIComponent(selectedDate)}`
      );
      setReports(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, selectedDate, refreshKey]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return (
    <div className="card">
      <div className="section-header">
        <h2>{title}</h2>
        <div className="filter-group">
          <label htmlFor="report-date" className="muted-text">
            Report date:
          </label>
          <input
            id="report-date"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
          />
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading && !reports ? (
        <p className="muted-text">Loading reports...</p>
      ) : reports ? (
        <>
          <div className="reports-grid">
            <ReportCard
              title="Daily"
              subtitle={formatDisplayDate(reports.daily.startDate)}
              summary={reports.daily}
            />
            <ReportCard
              title="Month-to-date"
              subtitle={`${formatDisplayDate(
                reports.monthToDate.startDate
              )} – ${formatDisplayDate(reports.monthToDate.endDate)}`}
              summary={reports.monthToDate}
            />
            <ReportCard
              title="Monthly (Previous Month)"
              subtitle={`${formatDisplayDate(
                reports.monthly.startDate
              )} – ${formatDisplayDate(reports.monthly.endDate)}`}
              summary={reports.monthly}
            />
          </div>

          <div className="daily-breakdown">
            <h3>
              Daily Readings ({formatDisplayDate(reports.daily.startDate)})
            </h3>
            {reports.daily.readings.length === 0 ? (
              <p className="muted-text">
                No readings logged on {formatDisplayDate(reports.daily.startDate)}.
              </p>
            ) : (
              <ul className="daily-list">
                {reports.daily.readings.map((item) => {
                  const status = getGlucoseStatus(item.value);
                  return (
                    <li key={item.id} className="daily-list-item">
                      <span>{SLOT_LABELS[item.slot] || item.slot}</span>
                      <div className="daily-item-right">
                        <strong>{item.value} mg/dl</strong>
                        <span className={`badge ${status.className}`}>
                          {status.label}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <MonthlyChart readings={reports.monthToDate.readings} />
        </>
      ) : null}
    </div>
  );
}
