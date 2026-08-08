import { getFirebaseEnvConfig } from '../../utils/env';
import {
  clearDemoSession,
  createDemoSession,
  readDemoSession,
  writeDemoSession,
  type StorageLike,
} from './storage';
import type { AppSession } from './types';

export interface SessionController {
  getSession(): AppSession | null;
  getSessionLoading(): boolean;
  isFirebaseConfigured(): boolean;
  enterDemoMode(): Extract<AppSession, { kind: 'demo' }>;
  setFirebaseSession(input: {
    userId: string;
    displayName: string | null;
    email?: string | null;
  }): Extract<AppSession, { kind: 'firebase' }>;
  clearFirebaseSession(): void;
  signOut(): void;
  subscribe(listener: () => void): () => void;
  /** Test helper: replace in-memory state without touching storage. */
  __resetForTests(next?: AppSession | null): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function createSessionController(options?: {
  storage?: StorageLike | null;
}): SessionController {
  const storage = options?.storage === undefined ? getDefaultStorage() : options.storage;
  let session: AppSession | null = storage ? readDemoSession(storage) : null;
  let sessionLoading = false;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  return {
    getSession: () => session,
    getSessionLoading: () => sessionLoading,
    isFirebaseConfigured: () => getFirebaseEnvConfig() !== null,

    enterDemoMode() {
      const demo = createDemoSession();
      if (storage) writeDemoSession(storage, demo);
      session = demo;
      sessionLoading = false;
      emit();
      return demo;
    },

    setFirebaseSession(input) {
      // Firebase takes over; drop any persisted demo envelope.
      if (storage) clearDemoSession(storage);
      const next: Extract<AppSession, { kind: 'firebase' }> = {
        kind: 'firebase',
        userId: input.userId,
        displayName: input.displayName,
        email: input.email ?? null,
        localOnly: false,
      };
      session = next;
      sessionLoading = false;
      emit();
      return next;
    },

    clearFirebaseSession() {
      if (session?.kind === 'firebase') {
        session = null;
        sessionLoading = false;
        emit();
      }
    },

    signOut() {
      if (session?.kind === 'demo' && storage) {
        clearDemoSession(storage);
      }
      // Demo sign-out must not require Firebase. Firebase sign-out is handled by the caller.
      session = null;
      sessionLoading = false;
      emit();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    __resetForTests(next = null) {
      session = next;
      sessionLoading = false;
      emit();
    },
  };
}

/** Process-wide session controller used by the app. */
export const appSession = createSessionController();
