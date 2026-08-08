import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(root, '.env.local') });
dotenv.config({ path: path.join(root, '.env') });

function truthy(value: string | undefined): boolean {
  if (!value) return false;
  const v = value.trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes' || v === 'on';
}

/** Billable AI is off unless explicitly opted in. */
export function isBillableAiAllowed(): boolean {
  return truthy(process.env.AETHERWORLD_ALLOW_BILLABLE_AI);
}

export function getOpenRouterApiKey(): string | undefined {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  return key || undefined;
}

export function getOpenRouterModel(): string {
  return process.env.OPENROUTER_MODEL?.trim() || 'openrouter/auto';
}

export function getOpenRouterSiteUrl(): string {
  return process.env.OPENROUTER_SITE_URL?.trim() || 'http://localhost:3000';
}

export function getOpenRouterAppName(): string {
  return process.env.OPENROUTER_APP_NAME?.trim() || 'AetherWorld';
}

export function getServerPort(): number {
  const port = parseInt(process.env.PORT || '8787', 10);
  return Number.isFinite(port) ? port : 8787;
}

/** True when an OpenRouter key is present (does not mean calls are allowed). */
export function isAiConfigured(): boolean {
  return !!getOpenRouterApiKey();
}

/**
 * Live OpenRouter calls require BOTH opt-in and a key.
 * Phase 0 default: returns false.
 */
export function canUseLiveAi(): boolean {
  return isBillableAiAllowed() && isAiConfigured();
}

export type HealthProvider = 'fixture' | 'openrouter' | 'blocked';

export function getHealthProvider(): HealthProvider {
  if (canUseLiveAi()) return 'openrouter';
  if (isBillableAiAllowed() && !isAiConfigured()) return 'blocked';
  return 'fixture';
}
