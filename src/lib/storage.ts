import 'expo-sqlite/localStorage/install';

/**
 * Synchronous key-value storage that survives app restarts (SQLite-backed on native,
 * the browser's localStorage on web). Wiped when the app is uninstalled, so anything that
 * must survive a reinstall also goes to the user's account.
 */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const deviceStorage: KeyValueStorage = globalThis.localStorage;

export function readJson<T>(key: string, fallback: T): T {
  const raw = deviceStorage.getItem(key);
  if (raw === null) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  deviceStorage.setItem(key, JSON.stringify(value));
}
