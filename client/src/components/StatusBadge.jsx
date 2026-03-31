import './StatusBadge.css';

export default function StatusBadge({ status, count }) {
  const config = {
    pending: { label: 'Pending Sync', icon: '⏳', className: 'badge-pending' },
    synced: { label: 'Synced', icon: '✅', className: 'badge-synced' },
    failed: { label: 'Sync Failed', icon: '❌', className: 'badge-failed' },
    offline: { label: 'Queued Offline', icon: '📴', className: 'badge-offline' }
  };

  const { label, icon, className } = config[status] || config.pending;

  return (
    <span className={`status-badge ${className}`}>
      <span className="badge-icon">{icon}</span>
      <span className="badge-label">{label}</span>
      {count !== undefined && count > 0 && (
        <span className="badge-count">{count}</span>
      )}
    </span>
  );
}
