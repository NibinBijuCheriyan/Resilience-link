import { updateReport } from '../services/api';
import './ReportTable.css';

const PRIORITY_COLORS = {
  low: '#4da8ff',
  medium: '#ffaa00',
  high: '#ff3c3c'
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  resolved: 'Resolved'
};

const INCIDENT_ICONS = {
  flood: '🌊',
  fire: '🔥',
  earthquake: '🌍',
  medical: '🏥',
  accident: '🚗',
  storm: '⛈️',
  landslide: '⛰️',
  other: '⚠️'
};

export default function ReportTable({ reports, onUpdate }) {
  async function handlePriorityChange(id, priority) {
    try {
      await updateReport(id, { priority });
      onUpdate?.();
    } catch (err) {
      console.error('Failed to update priority:', err);
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await updateReport(id, { status });
      onUpdate?.();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  }

  if (!reports || reports.length === 0) {
    return (
      <div className="table-empty">
        <span className="empty-icon">📋</span>
        <p>No reports found</p>
      </div>
    );
  }

  return (
    <div className="report-table-wrapper">
      <table className="report-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Reporter</th>
            <th>Description</th>
            <th>Location</th>
            <th>Source</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report, i) => (
            <tr key={report.id} style={{ animationDelay: `${i * 0.03}s` }}>
              <td className="cell-type">
                <span className="type-badge">
                  {INCIDENT_ICONS[report.incident_type] || '⚠️'}
                  <span>{report.incident_type}</span>
                </span>
              </td>
              <td className="cell-name">{report.name || 'Anonymous'}</td>
              <td className="cell-desc">{report.description}</td>
              <td className="cell-location">
                {report.address || (report.latitude ?
                  `${report.latitude.toFixed(3)}, ${report.longitude.toFixed(3)}` :
                  'N/A'
                )}
              </td>
              <td>
                <span className={`source-badge source-${report.source}`}>
                  {report.source === 'sms' ? '📱 SMS' : '📲 App'}
                </span>
              </td>
              <td>
                <select
                  className="priority-select"
                  value={report.priority}
                  onChange={e => handlePriorityChange(report.id, e.target.value)}
                  style={{ borderColor: PRIORITY_COLORS[report.priority] }}
                >
                  <option value="low">🟦 Low</option>
                  <option value="medium">🟨 Medium</option>
                  <option value="high">🟥 High</option>
                </select>
              </td>
              <td>
                <select
                  className="status-select"
                  value={report.status}
                  onChange={e => handleStatusChange(report.id, e.target.value)}
                >
                  <option value="pending">⏳ Pending</option>
                  <option value="in_progress">🔄 In Progress</option>
                  <option value="resolved">✅ Resolved</option>
                </select>
              </td>
              <td className="cell-time">
                {new Date(report.created_at).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
