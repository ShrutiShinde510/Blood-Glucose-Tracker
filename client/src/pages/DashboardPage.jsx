import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import ReadingForm from '../components/ReadingForm';
import ReadingsList from '../components/ReadingsList';
import ReportsSection from '../components/ReportsSection';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const [readings, setReadings] = useState([]);
  const [loadingReadings, setLoadingReadings] = useState(true);
  const [pageError, setPageError] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [editingReading, setEditingReading] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadReadings = useCallback(async () => {
    setLoadingReadings(true);
    setPageError('');
    try {
      const query = filterDate ? `?date=${encodeURIComponent(filterDate)}` : '';
      const data = await apiRequest(`/api/readings${query}`);
      setReadings(data.readings);
    } catch (err) {
      setPageError(err.message);
    } finally {
      setLoadingReadings(false);
    }
  }, [filterDate]);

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
        <span className="navbar-brand">Sweety</span>
        <div className="navbar-user">
          <span>Hi, {user?.name}</span>
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="container">
        {pageError && <div className="error-box">{pageError}</div>}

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
      </main>
    </div>
  );
}
