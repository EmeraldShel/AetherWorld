import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AuthModal } from '../components/AuthModal';
import { appSession, hasAppAccess } from '../services/session';
import { saveToHistory, fetchUserHistory, saveToFavorites, fetchUserSaved, deleteUniverse } from '../services/firebaseService';
import { buildUniverseFixture } from '../shared/fixtures';

describe('AuthModal UI (Firebase absent)', () => {
  it('renders an enabled Continue in Demo Mode button and hides cloud form', () => {
    const onDemoLogin = vi.fn();
    const html = renderToStaticMarkup(
      React.createElement(AuthModal, {
        isOpen: true,
        onClose: () => {},
        onDemoLogin,
        isFirebaseConfigured: false,
      }),
    );

    expect(html).toContain('Continue in Demo Mode');
    expect(html).toContain('data-testid="demo-mode-button"');
    expect(html).toContain('type="button"');
    expect(html).toContain('Cloud login is not configured');
    expect(html).not.toContain('architect@aether.com');
    expect(html).not.toContain('Create Account');
  });

  it('activating demo entry updates the authoritative session used by the app guard', () => {
    appSession.__resetForTests(null);
    expect(hasAppAccess(appSession.getSession())).toBe(false);

    const onDemoLogin = () => {
      appSession.enterDemoMode();
    };

    // Simulate the App handler that AuthModal invokes (button is type=button, not form submit).
    onDemoLogin();
    expect(appSession.getSession()?.kind).toBe('demo');
    expect(hasAppAccess(appSession.getSession())).toBe(true);
    appSession.signOut();
  });
});

describe('firebaseService respects appSession (demo)', () => {
  it('saves and lists through local adapter when demo session is active', async () => {
    const mem: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => (k in mem ? mem[k] : null),
      setItem: (k: string, v: string) => {
        mem[k] = v;
      },
      removeItem: (k: string) => {
        delete mem[k];
      },
    });

    appSession.__resetForTests(null);
    appSession.enterDemoMode();

    const fixture = buildUniverseFixture('Archive Smoke', 'en');
    await saveToHistory(fixture);
    const history = await fetchUserHistory();
    expect(history.length).toBeGreaterThanOrEqual(1);
    expect(history[0].themeName).toBe(fixture.themeName);

    await saveToFavorites(fixture);
    const saved = await fetchUserSaved();
    expect(saved.length).toBeGreaterThanOrEqual(1);

    const historyId = history[0].id!;
    await deleteUniverse(historyId);
    const after = await fetchUserHistory();
    expect(after.find((i) => i.id === historyId)).toBeUndefined();

    appSession.signOut();
    expect(await fetchUserHistory()).toEqual([]);
  });
});
