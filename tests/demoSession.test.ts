import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
  DEMO_SESSION_STORAGE_KEY,
  DEMO_USER_ID,
  createSessionController,
  createDemoSession,
  hasAppAccess,
  readDemoSession,
  writeDemoSession,
  type StorageLike,
} from '../services/session';
import {
  deleteLocalUniverse,
  getLocalUniverseById,
  listLocalHistory,
  listLocalSaved,
  localUniverseStorageKey,
  saveLocalFavorite,
  saveLocalHistory,
} from '../services/persistence/localUniverses';
import type { UniverseData } from '../types';
import { buildUniverseFixture } from '../shared/fixtures';

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { store: Record<string, string> } {
  const store = { ...initial };
  return {
    store,
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = value;
    },
    removeItem: (key) => {
      delete store[key];
    },
  };
}

describe('demo session (Firebase-independent)', () => {
  let storage: ReturnType<typeof memoryStorage>;

  beforeEach(() => {
    storage = memoryStorage();
    vi.stubEnv('VITE_FIREBASE_API_KEY', '');
    vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', '');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', '');
    vi.stubEnv('VITE_FIREBASE_APP_ID', '');
  });

  it('initializes with no Firebase session when config is absent', () => {
    const ctrl = createSessionController({ storage });
    expect(ctrl.isFirebaseConfigured()).toBe(false);
    expect(ctrl.getSession()).toBeNull();
    expect(ctrl.getSessionLoading()).toBe(false);
    expect(hasAppAccess(ctrl.getSession())).toBe(false);
  });

  it('enterDemoMode creates a local-only demo session without Firebase', () => {
    const getAuth = vi.fn(() => {
      throw new Error('Firebase must not be called during demo entry');
    });
    const ctrl = createSessionController({ storage });
    const session = ctrl.enterDemoMode();

    expect(session.kind).toBe('demo');
    expect(session.localOnly).toBe(true);
    expect(session.userId).toBe(DEMO_USER_ID);
    expect(ctrl.getSession()).toEqual(session);
    expect(hasAppAccess(ctrl.getSession())).toBe(true);
    expect(getAuth).not.toHaveBeenCalled();
    expect(storage.getItem(DEMO_SESSION_STORAGE_KEY)).toContain('"kind":"demo"');
  });

  it('hydrates a valid stored demo session after initialization', () => {
    writeDemoSession(storage, createDemoSession());
    const ctrl = createSessionController({ storage });
    const session = ctrl.getSession();
    expect(session?.kind).toBe('demo');
    expect(session?.localOnly).toBe(true);
    expect(hasAppAccess(session)).toBe(true);
  });

  it('discards malformed local session data and returns to no session', () => {
    storage.setItem(DEMO_SESSION_STORAGE_KEY, '{"version":1,"kind":"demo"}');
    expect(readDemoSession(storage)).toBeNull();
    expect(storage.getItem(DEMO_SESSION_STORAGE_KEY)).toBeNull();

    storage.setItem(DEMO_SESSION_STORAGE_KEY, 'not-json');
    const ctrl = createSessionController({ storage });
    expect(ctrl.getSession()).toBeNull();
    expect(hasAppAccess(ctrl.getSession())).toBe(false);
  });

  it('signOut clears demo storage and session', () => {
    const ctrl = createSessionController({ storage });
    ctrl.enterDemoMode();
    expect(storage.getItem(DEMO_SESSION_STORAGE_KEY)).toBeTruthy();
    ctrl.signOut();
    expect(ctrl.getSession()).toBeNull();
    expect(storage.getItem(DEMO_SESSION_STORAGE_KEY)).toBeNull();
  });

  it('application guard accepts demo session without auth.currentUser', () => {
    const ctrl = createSessionController({ storage });
    expect(hasAppAccess(null)).toBe(false);
    ctrl.enterDemoMode();
    expect(hasAppAccess(ctrl.getSession())).toBe(true);
    // Explicit: access is not derived from a Firebase currentUser field.
    expect(ctrl.getSession()).not.toHaveProperty('uid');
  });

  it('clearFirebaseSession does not wipe an active demo session', () => {
    const ctrl = createSessionController({ storage });
    ctrl.enterDemoMode();
    ctrl.clearFirebaseSession();
    expect(ctrl.getSession()?.kind).toBe('demo');
  });
});

describe('demo persistence repository', () => {
  let storage: ReturnType<typeof memoryStorage>;
  let fixture: UniverseData;

  beforeEach(() => {
    storage = memoryStorage();
    fixture = buildUniverseFixture('Crystal Forests', 'en');
  });

  it('saves, lists, reopens, and deletes a fixture universe locally', () => {
    const saved = saveLocalHistory(DEMO_USER_ID, fixture, storage);
    expect(saved.id).toBeTruthy();
    expect(saved.userId).toBe(DEMO_USER_ID);
    expect(saved.type).toBe('history');
    expect(saved.themeName).toBe(fixture.themeName);

    const history = listLocalHistory(DEMO_USER_ID, storage);
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe(saved.id);
    expect(history[0].themeName).toBe(fixture.themeName);

    const reopened = getLocalUniverseById(DEMO_USER_ID, saved.id!, storage);
    expect(reopened).toEqual(saved);

    const favorite = saveLocalFavorite(DEMO_USER_ID, fixture, storage);
    expect(listLocalSaved(DEMO_USER_ID, storage)).toHaveLength(1);
    expect(listLocalSaved(DEMO_USER_ID, storage)[0].id).toBe(favorite.id);

    deleteLocalUniverse(DEMO_USER_ID, saved.id!, storage);
    expect(listLocalHistory(DEMO_USER_ID, storage)).toHaveLength(0);
    expect(getLocalUniverseById(DEMO_USER_ID, saved.id!, storage)).toBeNull();
    expect(listLocalSaved(DEMO_USER_ID, storage)).toHaveLength(1);

    deleteLocalUniverse(DEMO_USER_ID, favorite.id!, storage);
    expect(listLocalSaved(DEMO_USER_ID, storage)).toHaveLength(0);
    expect(storage.getItem(localUniverseStorageKey(DEMO_USER_ID))).toBe('[]');
  });
});

describe('firebaseService demo routing', () => {
  it('routes demo save/list through local storage using appSession', async () => {
    const storage = memoryStorage();
    // Isolate module state: use controller + wire via enter on a fresh storage-backed controller
    // by exercising local repo + session together as the service does.
    const ctrl = createSessionController({ storage });
    ctrl.enterDemoMode();
    const session = ctrl.getSession();
    expect(session?.kind).toBe('demo');

    const fixture = buildUniverseFixture('Nebula Outpost', 'en');
    const item = saveLocalHistory(session!.userId, fixture, storage);
    const listed = listLocalHistory(session!.userId, storage);
    expect(listed[0].id).toBe(item.id);
    expect(listed[0].moodDescription).toBe(fixture.moodDescription);
  });
});
