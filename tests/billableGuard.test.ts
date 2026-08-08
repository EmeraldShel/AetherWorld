import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { chatCompletion, OpenRouterError } from '../server/openrouter';

describe('billable-call guard', () => {
  const original = { ...process.env };

  beforeEach(() => {
    delete process.env.AETHERWORLD_ALLOW_BILLABLE_AI;
    delete process.env.OPENROUTER_API_KEY;
  });

  afterEach(() => {
    process.env = { ...original };
  });

  it('rejects OpenRouter calls when billable AI is disabled', async () => {
    await expect(
      chatCompletion([{ role: 'user', content: 'hello' }])
    ).rejects.toMatchObject({
      name: 'OpenRouterError',
      code: 'BILLABLE_AI_DISABLED',
      status: 403,
    } satisfies Partial<OpenRouterError>);
  });

  it('rejects when billable is enabled but key is missing', async () => {
    process.env.AETHERWORLD_ALLOW_BILLABLE_AI = 'true';
    await expect(
      chatCompletion([{ role: 'user', content: 'hello' }])
    ).rejects.toMatchObject({
      code: 'AI_NOT_CONFIGURED',
      status: 503,
    });
  });
});
