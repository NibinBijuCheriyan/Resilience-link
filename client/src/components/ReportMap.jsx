import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './ReportMap.css';

const PRIORITY_COLORS = {
  high: '#ff3c3c',
  medium: '#ffaa00',
  low: '#4da8ff'
};

const INCIDENT_ICONS = {
  flood: '🌊', fire: '🔥', earthquake: '🌍', medical: '🏥',
  accident: '🚗', storm: '⛈️', landslide: '⛰️', other: '⚠️'
};

const STATUS_LABELS = {
  pending: '⏳ Pending',
  in_progress: '🔄 In Progress',
  resolved: '✅ Resolved'
};

export default function ReportMap({ reports }) {
  // Default center: Bangalore, India — adjust as needed
  const defaultCenter = [12.9716, 77.5946];
  const defaultZoom = 12;

  const validReports = reports.filter(r => r.latitude && r.longitude);

  // Calculate center from reports if available
  const center = validReports.length > 0
    ? [
        validReports.reduce((sum, r) => sum + r.latitude, 0) / validReports.length,
        validReports.reduce((sum, r) => sum + r.longitude, 0) / validReports.length
      ]
    : defaultCenter;

  return (
    <div className="report-map-container">
      <MapContainer
        center={center}
        zoom={defaultZoom}
        className="report-map"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {validReports.map(report => (
          <CircleMarker
            key={report.id}
            center={[report.latitude, report.longitude]}
            radius={report.priority === 'high' ? 12 : report.priority === 'medium' ? 9 : 7}
            pathOptions={{
              color: PRIORITY_COLORS[report.priority] || '#ffaa00',
              fillColor: PRIORITY_COLORS[report.priority] || '#ffaa00',
              fillOpacity: 0.6,
              weight: 2
            }}
          >
            <Popup className="map-popup">
              <div className="popup-content">
                <div className="popup-header">
                  <span className="popup-type-icon">
                    {INCIDENT_ICONS[report.incident_type] || '⚠️'}
                  </span>
                  <strong>{report.incident_type?.toUpperCase()}</strong>
                </div>
                <p className="popup-desc">{report.description}</p>
                <div className="popup-meta">
                  <span className="popup-reporter">👤 {report.name || 'Anonymous'}</span>
                  <span className="popup-status">{STATUS_LABELS[report.status]}</span>
                </div>
                {report.address && (
                  <p className="popup-address">📍 {report.address}</p>
                )}
                <p className="popup-time">
                  🕐 {new Date(report.created_at).toLocaleString('en-IN')}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {validReports.length === 0 && (
        <div className="map-overlay-empty">
          <span>🗺️</span>
          <p>No geolocated reports to display</p>
        </div>
      )}

      <div className="map-legend">
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#ff3c3c' }} /> High
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#ffaa00' }} /> Medium
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#4da8ff' }} /> Low
        </span>
      </div>
    </div>
  );
}
