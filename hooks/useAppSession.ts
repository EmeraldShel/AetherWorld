import { useSyncExternalStore } from 'react';
import { appSession, type AppSession } from '../services/session';

export function useAppSession(): {
  session: AppSession | null;
  sessionLoading: boolean;
  isFirebaseConfigured: boolean;
  enterDemoMode: () => Extract<AppSession, { kind: 'demo' }>;
  signOut: () => void;
  hasAccess: boolean;
} {
  const session = useSyncExternalStore(
    appSession.subscribe,
    appSession.getSession,
    () => null,
  );
  const sessionLoading = useSyncExternalStore(
    appSession.subscribe,
    appSession.getSessionLoading,
    () => false,
  );

  return {
    session,
    sessionLoading,
    isFirebaseConfigured: appSession.isFirebaseConfigured(),
    enterDemoMode: () => appSession.enterDemoMode(),
    signOut: () => appSession.signOut(),
    hasAccess: session !== null,
  };
}
