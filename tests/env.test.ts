import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import {
  canUseLiveAi,
  getHealthProvider,
  isAiConfigured,
  isBillableAiAllowed,
} from '../server/env';

describe('environment validation', () => {
  const original = { ...process.env };

  beforeEach(() => {
    delete process.env.AETHERWORLD_ALLOW_BILLABLE_AI;
    delete process.env.OPENROUTER_API_KEY;
  });

  afterEach(() => {
    process.env = { ...original };
  });

  it('defaults billable AI to disabled', () => {
    expect(isBillableAiAllowed()).toBe(false);
    expect(canUseLiveAi()).toBe(false);
    expect(getHealthProvider()).toBe('fixture');
  });

  it('blocks live AI when opt-in is true but key is missing', () => {
    process.env.AETHERWORLD_ALLOW_BILLABLE_AI = 'true';
    expect(isBillableAiAllowed()).toBe(true);
    expect(isAiConfigured()).toBe(false);
    expect(canUseLiveAi()).toBe(false);
    expect(getHealthProvider()).toBe('blocked');
  });

  it('allows live AI only with opt-in and key', () => {
    process.env.AETHERWORLD_ALLOW_BILLABLE_AI = 'true';
    process.env.OPENROUTER_API_KEY = 'sk-or-v1-test-not-real';
    expect(canUseLiveAi()).toBe(true);
    expect(getHealthProvider()).toBe('openrouter');
  });
});
