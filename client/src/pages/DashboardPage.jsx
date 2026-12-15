import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();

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
        <div className="card">
          <h2>Blood Glucose Tracker</h2>
          <p className="muted-text">
            You are logged in as {user?.email}. Readings and reports will be added in the next steps.
          </p>
        </div>
      </main>
    </div>
  );
}
