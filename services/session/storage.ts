import {
  DEMO_DISPLAY_NAME,
  DEMO_EMAIL,
  DEMO_SESSION_STORAGE_KEY,
  DEMO_USER_ID,
  type AppSession,
} from './types';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface StoredDemoEnvelope {
  version: 1;
  kind: 'demo';
  userId: string;
  displayName: string;
  email: string;
  localOnly: true;
}

function isStoredDemoEnvelope(value: unknown): value is StoredDemoEnvelope {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    v.version === 1 &&
    v.kind === 'demo' &&
    v.localOnly === true &&
    typeof v.userId === 'string' &&
    v.userId.length > 0 &&
    typeof v.displayName === 'string' &&
    typeof v.email === 'string'
  );
}

export function createDemoSession(
  overrides?: Partial<Pick<Extract<AppSession, { kind: 'demo' }>, 'userId' | 'displayName' | 'email'>>,
): Extract<AppSession, { kind: 'demo' }> {
  return {
    kind: 'demo',
    userId: overrides?.userId ?? DEMO_USER_ID,
    displayName: overrides?.displayName ?? DEMO_DISPLAY_NAME,
    email: overrides?.email ?? DEMO_EMAIL,
    localOnly: true,
  };
}

export function readDemoSession(storage: StorageLike): Extract<AppSession, { kind: 'demo' }> | null {
  try {
    const raw = storage.getItem(DEMO_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isStoredDemoEnvelope(parsed)) {
      storage.removeItem(DEMO_SESSION_STORAGE_KEY);
      return null;
    }
    return createDemoSession({
      userId: parsed.userId,
      displayName: parsed.displayName,
      email: parsed.email,
    });
  } catch {
    try {
      storage.removeItem(DEMO_SESSION_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    return null;
  }
}

export function writeDemoSession(
  storage: StorageLike,
  session: Extract<AppSession, { kind: 'demo' }>,
): void {
  const envelope: StoredDemoEnvelope = {
    version: 1,
    kind: 'demo',
    userId: session.userId,
    displayName: session.displayName,
    email: session.email,
    localOnly: true,
  };
  storage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(envelope));
}

export function clearDemoSession(storage: StorageLike): void {
  storage.removeItem(DEMO_SESSION_STORAGE_KEY);
}
