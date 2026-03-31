import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { startSyncListener } from './services/sync';
import OfflineBanner from './components/OfflineBanner';
import ReportPage from './pages/ReportPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import './App.css';

function NavBar() {
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard';

  // Hide nav on dashboard (it has its own header)
  if (isDashboard) return null;

  return (
    <nav className="app-nav">
      <Link to="/" className="nav-brand">
        <span className="nav-icon">⚡</span>
        <span className="nav-name">ResilienceLink</span>
      </Link>
      <div className="nav-links">
        <Link
          to="/"
          className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
        >
          🚨 Report
        </Link>
        <Link
          to="/login"
          className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
        >
          🛡️ Admin
        </Link>
      </div>
    </nav>
  );
}

function App() {
  useEffect(() => {
    startSyncListener();
  }, []);

  return (
    <Router>
      <OfflineBanner />
      <NavBar />
      <Routes>
        <Route path="/" element={<ReportPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </Router>
  );
}

export default App;
