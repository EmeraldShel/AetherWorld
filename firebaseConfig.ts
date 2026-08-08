import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth as createAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseEnvConfig } from './utils/env';

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let initAttempted = false;

function ensureFirebase(): boolean {
  if (initAttempted) return authInstance !== null;
  initAttempted = true;

  const config = getFirebaseEnvConfig();
  if (!config) {
    console.info('[Aether] Firebase not configured — auth and cloud sync are disabled.');
    return false;
  }

  try {
    app = initializeApp(config);
    authInstance = createAuth(app);
    dbInstance = getFirestore(app);
    return true;
  } catch (error) {
    console.warn('[Aether] Firebase initialization failed. Auth features disabled.', error);
    app = null;
    authInstance = null;
    dbInstance = null;
    return false;
  }
}

/** Whether Firebase was successfully initialized from env config. */
export function isFirebaseAvailable(): boolean {
  return ensureFirebase();
}

/** Lazily initialized Firebase Auth, or null when unavailable. */
export function getAuth(): Auth | null {
  ensureFirebase();
  return authInstance;
}

/** Lazily initialized Firestore, or null when unavailable. */
export function getDb(): Firestore | null {
  ensureFirebase();
  return dbInstance;
}
