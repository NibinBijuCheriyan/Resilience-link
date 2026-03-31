import { openDB } from 'idb';

const DB_NAME = 'resilience-link-db';
const DB_VERSION = 1;
const STORE_NAME = 'pending-reports';

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true
        });
        store.createIndex('synced', 'synced');
        store.createIndex('createdAt', 'createdAt');
      }
    }
  });
}

export async function addReport(report) {
  const db = await getDB();
  const entry = {
    ...report,
    synced: 0,
    createdAt: new Date().toISOString(),
    attempts: 0
  };
  const id = await db.add(STORE_NAME, entry);
  return { ...entry, id };
}

export async function getAllPending() {
  const db = await getDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const index = tx.store.index('synced');
  return index.getAll(0);
}

export async function getAllReports() {
  const db = await getDB();
  return db.getAll(STORE_NAME);
}

export async function markSynced(id) {
  const db = await getDB();
  const report = await db.get(STORE_NAME, id);
  if (report) {
    report.synced = 1;
    report.syncedAt = new Date().toISOString();
    await db.put(STORE_NAME, report);
  }
}

export async function deleteReport(id) {
  const db = await getDB();
  await db.delete(STORE_NAME, id);
}

export async function incrementAttempts(id) {
  const db = await getDB();
  const report = await db.get(STORE_NAME, id);
  if (report) {
    report.attempts = (report.attempts || 0) + 1;
    await db.put(STORE_NAME, report);
  }
}

export async function getPendingCount() {
  const db = await getDB();
  const index = db.transaction(STORE_NAME, 'readonly').store.index('synced');
  return index.count(0);
}
