import { getAllPending, markSynced, deleteReport } from './db.js';
import { bulkSyncReports } from './api.js';

let isSyncing = false;
let syncListenerStarted = false;

export async function syncReports() {
  if (isSyncing) return { synced: 0, pending: 0 };
  isSyncing = true;

  try {
    const pending = await getAllPending();

    if (pending.length === 0) {
      return { synced: 0, pending: 0 };
    }

    console.log(`📡 Syncing ${pending.length} pending reports...`);

    const formatted = pending.map(r => ({
      name: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
      address: r.address,
      incidentType: r.incidentType,
      description: r.description,
      createdAt: r.createdAt
    }));

    const result = await bulkSyncReports(formatted);

    // Mark all as synced / remove from local DB
    for (const report of pending) {
      await deleteReport(report.id);
    }

    console.log(`✅ Synced ${result.synced} reports successfully`);
    
    // Dispatch custom event for UI updates
    window.dispatchEvent(new CustomEvent('sync-complete', {
      detail: { synced: result.synced }
    }));

    return { synced: result.synced, pending: 0 };
  } catch (err) {
    console.error('❌ Sync failed:', err.message);
    
    window.dispatchEvent(new CustomEvent('sync-failed', {
      detail: { error: err.message }
    }));

    const remaining = await getAllPending();
    return { synced: 0, pending: remaining.length };
  } finally {
    isSyncing = false;
  }
}

export function startSyncListener() {
  if (syncListenerStarted) return;
  syncListenerStarted = true;

  // Sync when coming back online
  window.addEventListener('online', () => {
    console.log('🌐 Connection restored — triggering sync...');
    setTimeout(() => syncReports(), 1000);
  });

  // Log when going offline
  window.addEventListener('offline', () => {
    console.log('📴 Gone offline — reports will be queued locally');
  });

  // Try sync on initial load if online
  if (navigator.onLine) {
    setTimeout(() => syncReports(), 2000);
  }

  console.log('👂 Sync listener started');
}

export function isOnline() {
  return navigator.onLine;
}
