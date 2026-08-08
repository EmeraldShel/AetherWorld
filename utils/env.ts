/**
 * Client-side environment access only.
 * OpenRouter / billable keys must NEVER be read here.
 */

function readEnv(key: string): string | undefined {
  const fromMeta = (import.meta.env as Record<string, string | undefined>)[key];
  if (fromMeta && fromMeta.trim()) return fromMeta.trim();
  return undefined;
}

/**
 * Phase 0 default: mock.
 * Use `api` only when explicitly testing the local backend.
 */
export function getAiProviderPreference(): 'auto' | 'mock' | 'api' {
  const pref = readEnv('VITE_AI_PROVIDER') ?? 'mock';
  if (pref === 'mock' || pref === 'api' || pref === 'auto') {
    if (pref === 'auto') return 'mock';
    return pref;
  }
  return 'mock';
}

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const PLACEHOLDER_PATTERNS = /YOUR_API_KEY|your-project|123456789|abcdef/i;

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  return PLACEHOLDER_PATTERNS.test(value);
}

/** Returns Firebase config from env, or null when not configured. */
export function getFirebaseEnvConfig(): FirebaseEnvConfig | null {
  const apiKey = readEnv('VITE_FIREBASE_API_KEY');
  const authDomain = readEnv('VITE_FIREBASE_AUTH_DOMAIN');
  const projectId = readEnv('VITE_FIREBASE_PROJECT_ID');
  const storageBucket = readEnv('VITE_FIREBASE_STORAGE_BUCKET');
  const messagingSenderId = readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID');
  const appId = readEnv('VITE_FIREBASE_APP_ID');

  if (
    isPlaceholder(apiKey) ||
    isPlaceholder(authDomain) ||
    isPlaceholder(projectId) ||
    isPlaceholder(appId)
  ) {
    return null;
  }

  return {
    apiKey: apiKey!,
    authDomain: authDomain!,
    projectId: projectId!,
    storageBucket: storageBucket ?? `${projectId}.appspot.com`,
    messagingSenderId: messagingSenderId ?? '',
    appId: appId!,
  };
}
