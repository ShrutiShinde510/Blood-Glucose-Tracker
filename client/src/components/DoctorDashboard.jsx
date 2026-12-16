import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import ReportsSection from './ReportsSection';

export default function DoctorDashboard() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [assigning, setAssigning] = useState(false);

  async function loadPatients() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/doctor/patients');
      setPatients(data.patients);
      if (data.patients.length > 0 && !selectedPatient) {
        setSelectedPatient(data.patients[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPatients();
  }, []);

  async function handleAssignPatient(e) {
    e.preventDefault();
    setError('');
    if (!patientEmail.trim()) {
      setError('Please enter a patient email.');
      return;
    }

    setAssigning(true);
    try {
      const data = await apiRequest('/api/doctor/patients', {
        method: 'POST',
        body: JSON.stringify({ email: patientEmail }),
      });
      setPatientEmail('');
      await loadPatients();
      setSelectedPatient(data.patient);
    } catch (err) {
      setError(err.message);
    } finally {
      setAssigning(false);
    }
  }

  return (
    <>
      <div className="card">
        <div className="section-header">
          <h2>Assigned Patients</h2>
          <form className="filter-group" onSubmit={handleAssignPatient} autoComplete="off">
            <input
              type="email"
              autoComplete="off"
              value={patientEmail}
              onChange={(e) => setPatientEmail(e.target.value)}
              placeholder="Assign patient by email"
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={assigning}>
              {assigning ? 'Adding...' : 'Add Patient'}
            </button>
          </form>
        </div>

        {error && <div className="error-box">{error}</div>}

        {loading ? (
          <p className="muted-text">Loading patients...</p>
        ) : patients.length === 0 ? (
          <p className="muted-text">
            No patients assigned yet. Enter a registered patient&apos;s email above to view their reports.
          </p>
        ) : (
          <div className="patient-selector-grid">
            {patients.map((patient) => {
              const isSelected = selectedPatient?.id === patient.id;
              return (
                <button
                  key={patient.id}
                  type="button"
                  className={`patient-tab ${isSelected ? 'patient-tab-active' : ''}`}
                  onClick={() => setSelectedPatient(patient)}
                >
                  <span className="patient-tab-name">{patient.name}</span>
                  <span className="patient-tab-email">{patient.email}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedPatient && (
        <ReportsSection
          endpoint={`/api/doctor/patients/${selectedPatient.id}/reports`}
          title={`Reports — ${selectedPatient.name}`}
        />
      )}
    </>
  );
}
