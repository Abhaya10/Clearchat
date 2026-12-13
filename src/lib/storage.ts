export const STORAGE_NAMESPACE = 'clearchat:';
export const STORAGE_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  schemaVersion: `${STORAGE_NAMESPACE}schema_version`,
  activeProfileId: `${STORAGE_NAMESPACE}active_profile_id`,
  userTerms: `${STORAGE_NAMESPACE}user_terms`,
  allowlist: `${STORAGE_NAMESPACE}allowlist`,
  learningLog: `${STORAGE_NAMESPACE}learning_log`,
  controls: `${STORAGE_NAMESPACE}controls`,
  messages: `${STORAGE_NAMESPACE}messages`,
  stats: `${STORAGE_NAMESPACE}stats`,
  researcherConfig: `${STORAGE_NAMESPACE}researcher_config`,
  researcherEvents: `${STORAGE_NAMESPACE}researcher_events`,
  taskTimers: `${STORAGE_NAMESPACE}task_timers`,
} as const;

export interface StorageEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

export function ensureSchemaVersion(): void {
  const storage = getSafeStorage();
  if (!storage) return;

  try {
    const existing = storage.getItem(STORAGE_KEYS.schemaVersion);
    if (existing !== String(STORAGE_SCHEMA_VERSION)) {
      storage.setItem(STORAGE_KEYS.schemaVersion, String(STORAGE_SCHEMA_VERSION));
    }
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function readStorage<T>(key: string, fallback: T): T {
  const storage = getSafeStorage();
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StorageEnvelope<T>>;
    if (parsed && parsed.version === STORAGE_SCHEMA_VERSION && parsed.data !== undefined) {
      return parsed.data;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, data: T): boolean {
  const storage = getSafeStorage();
  if (!storage) return false;

  try {
    ensureSchemaVersion();
    const envelope: StorageEnvelope<T> = {
      version: STORAGE_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      data,
    };
    storage.setItem(key, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageKey(key: string): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore errors
  }
}

/**
 * Central clearAll() function removing all keys in the `clearchat:` namespace.
 */
export function clearAll(): number {
  const storage = getSafeStorage();
  if (!storage) return 0;

  const keysToRemove: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key && key.startsWith(STORAGE_NAMESPACE)) {
      keysToRemove.push(key);
    }
  }

  for (const key of keysToRemove) {
    storage.removeItem(key);
  }
  return keysToRemove.length;
}

export function listClearChatKeys(): string[] {
  const storage = getSafeStorage();
  if (!storage) return [];

  const keys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key && key.startsWith(STORAGE_NAMESPACE)) {
      keys.push(key);
    }
  }
  return keys.sort();
}
