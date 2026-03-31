import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchReports, fetchStats, logout, isAuthenticated } from '../services/api';
import ReportTable from '../components/ReportTable';
import ReportMap from '../components/ReportMap';
import './DashboardPage.css';

export default function DashboardPage() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [view, setView] = useState('table');
  const [filters, setFilters] = useState({ incidentType: '', priority: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadData();
    const interval = setInterval(loadData, 10000); // Auto-refresh every 10s
    return () => clearInterval(interval);
  }, [filters]);

  const loadData = useCallback(async () => {
    try {
      const [reportsData, statsData] = await Promise.all([
        fetchReports(filters),
        fetchStats()
      ]);
      setReports(reportsData.reports || []);
      setStats(statsData);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      if (err.message.includes('401') || err.message.includes('403')) {
        logout();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [filters, navigate]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function handleFilterChange(key, value) {
    setFilters(f => ({ ...f, [key]: value }));
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="dash-header">
        <div className="dash-header-left">
          <h1 className="dash-title">
            <span className="dash-logo">⚡</span>
            ResilienceLink
          </h1>
          <span className="dash-badge">COMMAND CENTER</span>
        </div>
        <div className="dash-header-right">
          {lastRefresh && (
            <span className="dash-refresh">
              🔄 {lastRefresh.toLocaleTimeString('en-IN')}
            </span>
          )}
          <button className="dash-refresh-btn" onClick={loadData}>Refresh</button>
          <button className="dash-logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Stats Bar */}
      {stats && (
        <div className="stats-bar">
          <div className="stat-card stat-total">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Total Reports</span>
          </div>
          <div className="stat-card stat-high">
            <span className="stat-number">{stats.byPriority.high}</span>
            <span className="stat-label">🔴 High Priority</span>
          </div>
          <div className="stat-card stat-medium">
            <span className="stat-number">{stats.byPriority.medium}</span>
            <span className="stat-label">🟡 Medium</span>
          </div>
          <div className="stat-card stat-low">
            <span className="stat-number">{stats.byPriority.low}</span>
            <span className="stat-label">🔵 Low</span>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-number">{stats.byStatus.pending}</span>
            <span className="stat-label">⏳ Pending</span>
          </div>
          <div className="stat-card stat-progress">
            <span className="stat-number">{stats.byStatus.in_progress}</span>
            <span className="stat-label">🔄 In Progress</span>
          </div>
          <div className="stat-card stat-resolved">
            <span className="stat-number">{stats.byStatus.resolved}</span>
            <span className="stat-label">✅ Resolved</span>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="dash-controls">
        <div className="dash-filters">
          <select
            value={filters.incidentType}
            onChange={e => handleFilterChange('incidentType', e.target.value)}
            className="dash-filter-select"
          >
            <option value="">All Types</option>
            <option value="flood">🌊 Flood</option>
            <option value="fire">🔥 Fire</option>
            <option value="earthquake">🌍 Earthquake</option>
            <option value="medical">🏥 Medical</option>
            <option value="accident">🚗 Accident</option>
            <option value="storm">⛈️ Storm</option>
            <option value="landslide">⛰️ Landslide</option>
            <option value="other">⚠️ Other</option>
          </select>

          <select
            value={filters.priority}
            onChange={e => handleFilterChange('priority', e.target.value)}
            className="dash-filter-select"
          >
            <option value="">All Priorities</option>
            <option value="high">🟥 High</option>
            <option value="medium">🟨 Medium</option>
            <option value="low">🟦 Low</option>
          </select>

          <select
            value={filters.status}
            onChange={e => handleFilterChange('status', e.target.value)}
            className="dash-filter-select"
          >
            <option value="">All Statuses</option>
            <option value="pending">⏳ Pending</option>
            <option value="in_progress">🔄 In Progress</option>
            <option value="resolved">✅ Resolved</option>
          </select>
        </div>

        <div className="view-toggle">
          <button
            className={`view-btn ${view === 'table' ? 'active' : ''}`}
            onClick={() => setView('table')}
          >
            📋 Table
          </button>
          <button
            className={`view-btn ${view === 'map' ? 'active' : ''}`}
            onClick={() => setView('map')}
          >
            🗺️ Map
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="dash-content">
        {loading ? (
          <div className="dash-loading">
            <span className="spinner large" />
            <p>Loading reports...</p>
          </div>
        ) : view === 'table' ? (
          <ReportTable reports={reports} onUpdate={loadData} />
        ) : (
          <ReportMap reports={reports} />
        )}
      </div>
    </div>
  );
}
