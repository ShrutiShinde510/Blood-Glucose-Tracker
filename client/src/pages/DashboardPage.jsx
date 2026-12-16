import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import { getTodayDateString } from '../constants/slots';
import TodayProgress from '../components/TodayProgress';
import ReadingForm from '../components/ReadingForm';
import ReadingsList from '../components/ReadingsList';
import ReportsSection from '../components/ReportsSection';
import DoctorDashboard from '../components/DoctorDashboard';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const isDoctor = user?.role === 'doctor';

  const [readings, setReadings] = useState([]);
  const [todayReadings, setTodayReadings] = useState([]);
  const [loadingReadings, setLoadingReadings] = useState(true);
  const [pageError, setPageError] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [editingReading, setEditingReading] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadReadings = useCallback(async () => {
    if (isDoctor) return;
    setLoadingReadings(true);
    setPageError('');
    try {
      const today = getTodayDateString();
      const query = filterDate ? `?date=${encodeURIComponent(filterDate)}` : '';

      const [listData, todayData] = await Promise.all([
        apiRequest(`/api/readings${query}`),
        apiRequest(`/api/readings?date=${encodeURIComponent(today)}`),
      ]);

      setReadings(listData.readings);
      setTodayReadings(todayData.readings);
    } catch (err) {
      setPageError(err.message);
    } finally {
      setLoadingReadings(false);
    }
  }, [filterDate, isDoctor]);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  async function handleSaved() {
    setEditingReading(null);
    setRefreshKey((prev) => prev + 1);
    await loadReadings();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this reading?')) {
      return;
    }
    setPageError('');
    try {
      await apiRequest(`/api/readings/${id}`, { method: 'DELETE' });
      if (editingReading && editingReading.id === id) {
        setEditingReading(null);
      }
      setRefreshKey((prev) => prev + 1);
      await loadReadings();
    } catch (err) {
      setPageError(err.message);
    }
  }

  return (
    <div>
      <header className="navbar">
        <div className="navbar-brand-group">
          <span className="navbar-brand">Sweety</span>
          <span className="navbar-tag">Glucose Tracker</span>
        </div>
        <div className="navbar-user">
          <span>{user?.name}</span>
          {isDoctor && <span className="role-badge">Doctor</span>}
          <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="container">
        {isDoctor ? (
          <DoctorDashboard />
        ) : (
          <>
            {pageError && <div className="error-box">{pageError}</div>}

            <TodayProgress readings={todayReadings} />

            <ReadingForm
              editingReading={editingReading}
              onSaved={handleSaved}
              onCancelEdit={() => setEditingReading(null)}
            />

            <ReportsSection refreshKey={refreshKey} />

            <ReadingsList
              readings={readings}
              loading={loadingReadings}
              filterDate={filterDate}
              onFilterDateChange={setFilterDate}
              onEdit={(reading) => setEditingReading(reading)}
              onDelete={handleDelete}
            />
          </>
        )}
      </main>
    </div>
  );
}
