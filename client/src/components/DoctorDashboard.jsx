import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import ReportsSection from './ReportsSection';

export default function DoctorDashboard() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/doctor/patients')
      .then((data) => {
        setPatients(data.patients);
        if (data.patients.length > 0) {
          setSelectedPatient(data.patients[0]);
        }
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <>
      <div className="card">
        <h2>Assigned Patients</h2>

        {error && <div className="error-box">{error}</div>}

        {loading ? (
          <p className="muted-text">Loading patients...</p>
        ) : patients.length === 0 ? (
          <p className="muted-text">No patients are assigned to your account yet.</p>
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
