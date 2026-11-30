import type { StateStorage } from 'zustand/middleware';

const DB_NAME = 'cyberops-indexeddb';
const DB_VERSION = 1;
const STORE_NAME = 'player_state';
const LEGACY_LOCALSTORAGE_KEY = 'cyberops:player-storage';

let dbPromise: Promise<IDBDatabase> | null = null;

function openCyberOpsDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open IndexedDB'));
    };
  });

  return dbPromise;
}

export async function idbGetItem(key: string): Promise<string | null> {
  try {
    const db = await openCyberOpsDb();
    const value = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => reject(req.error);
    });

    if (value !== null) {
      return value;
    }

    // Migrate any existing pre-IndexedDB localStorage progress seamlessly on first load
    if (typeof window !== 'undefined' && key === LEGACY_LOCALSTORAGE_KEY) {
      const legacy = window.localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
      if (legacy) {
        await idbSetItem(key, legacy);
        return legacy;
      }
    }
    return null;
  } catch {
    if (typeof window !== 'undefined') {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function idbSetItem(key: string, value: string): Promise<void> {
  try {
    const db = await openCyberOpsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // Ignore quota/private-mode storage failure
      }
    }
  }
}

export async function idbRemoveItem(key: string): Promise<void> {
  try {
    const db = await openCyberOpsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

export const indexedDbStateStorage: StateStorage = {
  getItem: idbGetItem,
  setItem: idbSetItem,
  removeItem: idbRemoveItem,
};

export async function checkIndexedDbAvailable(): Promise<boolean> {
  try {
    await openCyberOpsDb();
    return true;
  } catch {
    return false;
  }
}
