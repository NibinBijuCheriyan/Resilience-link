import { useState, useEffect } from 'react';
import './OfflineBanner.css';

export default function OfflineBanner() {
  const [online, setOnline] = useState(navigator.onLine);
  const [showRestored, setShowRestored] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      setShowRestored(true);
      setTimeout(() => setShowRestored(false), 3000);
    };
    const handleOffline = () => {
      setOnline(false);
      setShowRestored(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (online && !showRestored) return null;

  return (
    <div className={`offline-banner ${online ? 'restored' : 'offline'}`}>
      <div className="offline-banner-content">
        <span className="offline-banner-icon">
          {online ? '🌐' : '📴'}
        </span>
        <span className="offline-banner-text">
          {online
            ? 'Connection restored — syncing reports...'
            : 'You are offline — reports will be saved locally'}
        </span>
        <span className={`offline-banner-dot ${online ? 'dot-green' : 'dot-red'}`} />
      </div>
    </div>
  );
}
