/**
 * Authoritative application session.
 * Demo sessions are local-only and never become Firebase users.
 */
export type AppSession =
  | {
      kind: 'demo';
      userId: string;
      displayName: string;
      email: string;
      localOnly: true;
    }
  | {
      kind: 'firebase';
      userId: string;
      displayName: string | null;
      email?: string | null;
      localOnly: false;
    };

export const DEMO_USER_ID = 'demo-archivist';
export const DEMO_DISPLAY_NAME = 'Archivist';
export const DEMO_EMAIL = 'archivist@mail.com';

/** Versioned localStorage key for the demo session envelope. */
export const DEMO_SESSION_STORAGE_KEY = 'aetherworld.session.v1';

export function hasAppAccess(session: AppSession | null): boolean {
  return session !== null;
}
