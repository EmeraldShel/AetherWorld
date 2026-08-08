import type { UniverseData } from '../../types';

/** Versioned local universe archive scoped by session user id. */
export function localUniverseStorageKey(userId: string): string {
  return `aetherworld.universes.v1:${userId}`;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getStorage(): StorageLike | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

function readAll(storage: StorageLike, userId: string): UniverseData[] {
  try {
    const raw = storage.getItem(localUniverseStorageKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UniverseData[]) : [];
  } catch {
    return [];
  }
}

function writeAll(storage: StorageLike, userId: string, data: UniverseData[]): void {
  storage.setItem(localUniverseStorageKey(userId), JSON.stringify(data));
}

export function saveLocalHistory(
  userId: string,
  universeData: UniverseData,
  storage: StorageLike | null = getStorage(),
): UniverseData {
  if (!storage) {
    throw new Error('Local storage unavailable');
  }
  const history = readAll(storage, userId);
  const newItem: UniverseData = {
    ...universeData,
    id: universeData.id ?? `demo-${Date.now()}`,
    userId,
    createdAt: universeData.createdAt ?? Date.now(),
    type: 'history',
  };
  const updatedHistory = [newItem, ...history.filter((i) => i.type === 'history')].slice(0, 20);
  const savedItems = history.filter((i) => i.type === 'saved');
  writeAll(storage, userId, [...savedItems, ...updatedHistory]);
  return newItem;
}

export function saveLocalFavorite(
  userId: string,
  universeData: UniverseData,
  storage: StorageLike | null = getStorage(),
): UniverseData {
  if (!storage) {
    throw new Error('Local storage unavailable');
  }
  const current = readAll(storage, userId);
  const newItem: UniverseData = {
    ...universeData,
    id: universeData.id ?? `demo-save-${Date.now()}`,
    userId,
    createdAt: universeData.createdAt ?? Date.now(),
    type: 'saved',
  };
  writeAll(storage, userId, [...current, newItem]);
  return newItem;
}

export function listLocalHistory(
  userId: string,
  storage: StorageLike | null = getStorage(),
): UniverseData[] {
  if (!storage) return [];
  return readAll(storage, userId)
    .filter((item) => item.type === 'history')
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function listLocalSaved(
  userId: string,
  storage: StorageLike | null = getStorage(),
): UniverseData[] {
  if (!storage) return [];
  return readAll(storage, userId)
    .filter((item) => item.type === 'saved')
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function deleteLocalUniverse(
  userId: string,
  docId: string,
  storage: StorageLike | null = getStorage(),
): void {
  if (!storage) return;
  const all = readAll(storage, userId);
  writeAll(
    storage,
    userId,
    all.filter((item) => item.id !== docId),
  );
}

export function getLocalUniverseById(
  userId: string,
  docId: string,
  storage: StorageLike | null = getStorage(),
): UniverseData | null {
  if (!storage) return null;
  return readAll(storage, userId).find((item) => item.id === docId) ?? null;
}
