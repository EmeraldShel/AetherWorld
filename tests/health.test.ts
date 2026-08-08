import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { getHealthProvider, isBillableAiAllowed } from '../server/env';

describe('frontend/backend health behavior (server-side)', () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  beforeEach(() => {
    delete process.env.AETHERWORLD_ALLOW_BILLABLE_AI;
    delete process.env.OPENROUTER_API_KEY;
  });

  it('reports fixture provider by default', () => {
    expect(isBillableAiAllowed()).toBe(false);
    expect(getHealthProvider()).toBe('fixture');
  });

  it('reports blocked when opt-in without key', () => {
    process.env.AETHERWORLD_ALLOW_BILLABLE_AI = 'true';
    expect(getHealthProvider()).toBe('blocked');
  });
});
