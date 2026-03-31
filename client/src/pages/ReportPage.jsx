import { useState, useEffect } from 'react';
import { addReport } from '../services/db';
import { syncReports, isOnline } from '../services/sync';
import { getPendingCount } from '../services/db';
import StatusBadge from '../components/StatusBadge';
import './ReportPage.css';

const INCIDENT_TYPES = [
  { value: 'flood', label: 'Flood', icon: '🌊' },
  { value: 'fire', label: 'Fire', icon: '🔥' },
  { value: 'earthquake', label: 'Earthquake', icon: '🌍' },
  { value: 'medical', label: 'Medical', icon: '🏥' },
  { value: 'accident', label: 'Accident', icon: '🚗' },
  { value: 'storm', label: 'Storm', icon: '⛈️' },
  { value: 'landslide', label: 'Landslide', icon: '⛰️' },
  { value: 'other', label: 'Other', icon: '⚠️' }
];

export default function ReportPage() {
  const [form, setForm] = useState({
    name: '',
    incidentType: '',
    description: '',
    latitude: null,
    longitude: null,
    address: ''
  });
  const [gpsStatus, setGpsStatus] = useState('idle');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastStatus, setLastStatus] = useState(null);

  useEffect(() => {
    loadPendingCount();
    
    const handleSyncComplete = () => loadPendingCount();
    window.addEventListener('sync-complete', handleSyncComplete);
    return () => window.removeEventListener('sync-complete', handleSyncComplete);
  }, []);

  async function loadPendingCount() {
    const count = await getPendingCount();
    setPendingCount(count);
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setGpsStatus('unsupported');
      return;
    }
    setGpsStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({
          ...f,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        }));
        setGpsStatus('detected');
      },
      (err) => {
        console.error('GPS error:', err);
        setGpsStatus('failed');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.incidentType || !form.description) return;

    setSubmitting(true);
    try {
      // Always save to IndexedDB first (offline-first)
      await addReport(form);

      // Try to sync if online
      if (isOnline()) {
        const result = await syncReports();
        setLastStatus(result.synced > 0 ? 'synced' : 'pending');
      } else {
        setLastStatus('offline');
      }

      setSubmitted(true);
      setForm({
        name: '',
        incidentType: '',
        description: '',
        latitude: null,
        longitude: null,
        address: ''
      });
      setGpsStatus('idle');
      await loadPendingCount();

      // Reset success message after 5 seconds
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      console.error('Submit error:', err);
      setLastStatus('failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="report-page">
      <div className="report-hero">
        <div className="hero-pulse" />
        <h1 className="report-title">
          <span className="title-icon">🆘</span>
          Report Incident
        </h1>
        <p className="report-subtitle">
          Your report helps coordinate disaster response.
          {!isOnline() && ' Working offline — data saved locally.'}
        </p>
        {pendingCount > 0 && (
          <StatusBadge status="pending" count={pendingCount} />
        )}
      </div>

      {submitted && (
        <div className="success-toast">
          <span className="toast-icon">✅</span>
          <div>
            <strong>Report submitted successfully!</strong>
            <p>{lastStatus === 'synced' ? 'Synced to server.' : 'Saved locally — will sync when online.'}</p>
          </div>
        </div>
      )}

      <form className="report-form" onSubmit={handleSubmit}>
        {/* Name */}
        <div className="form-group">
          <label htmlFor="report-name">Your Name <span className="optional">(optional)</span></label>
          <input
            id="report-name"
            type="text"
            placeholder="Anonymous if left blank"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
        </div>

        {/* Incident Type */}
        <div className="form-group">
          <label>Incident Type <span className="required">*</span></label>
          <div className="incident-type-grid">
            {INCIDENT_TYPES.map(type => (
              <button
                key={type.value}
                type="button"
                className={`type-card ${form.incidentType === type.value ? 'active' : ''}`}
                onClick={() => setForm({ ...form, incidentType: type.value })}
              >
                <span className="type-icon">{type.icon}</span>
                <span className="type-label">{type.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="form-group">
          <label>Location</label>
          <div className="location-row">
            <button
              type="button"
              className="gps-button"
              onClick={detectLocation}
              disabled={gpsStatus === 'detecting'}
            >
              {gpsStatus === 'detecting' ? '📡 Detecting...' :
               gpsStatus === 'detected' ? '📍 Location Set' :
               gpsStatus === 'failed' ? '🔄 Retry GPS' :
               '📍 Detect Location'}
            </button>
            {gpsStatus === 'detected' && (
              <span className="gps-coords">
                {form.latitude?.toFixed(4)}, {form.longitude?.toFixed(4)}
              </span>
            )}
          </div>
          <input
            type="text"
            placeholder="Or enter address manually"
            value={form.address}
            onChange={e => setForm({ ...form, address: e.target.value })}
            className="address-input"
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="report-description">
            Description <span className="required">*</span>
          </label>
          <textarea
            id="report-description"
            rows={4}
            placeholder="Describe the incident — what happened, severity, any injuries..."
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="submit-button"
          disabled={submitting || !form.incidentType || !form.description}
        >
          {submitting ? (
            <>
              <span className="spinner" />
              Submitting...
            </>
          ) : (
            <>
              <span>🚨</span>
              Submit Report
            </>
          )}
        </button>

        <p className="offline-note">
          {isOnline() ? '🟢 Online — reports sync immediately' : '🔴 Offline — reports saved locally'}
        </p>
      </form>
    </div>
  );
}
