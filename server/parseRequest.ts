import { Language } from '../types.js';
import type { ParsedTextField } from '../shared/apiContract.js';

function trimString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Prefer `theme`, then fall back to `input`. */
export function parseTheme(body: Record<string, unknown>): ParsedTextField {
  const theme = trimString(body.theme);
  if (theme) return { value: theme, source: 'theme' };
  const input = trimString(body.input);
  if (input) return { value: input, source: 'input' };
  return { value: '', source: null };
}

/** Prefer `query`, then fall back to `input`. */
export function parseQuery(body: Record<string, unknown>): ParsedTextField {
  const query = trimString(body.query);
  if (query) return { value: query, source: 'query' };
  const input = trimString(body.input);
  if (input) return { value: input, source: 'input' };
  return { value: '', source: null };
}

/** Prefer `prompt`, then fall back to `input`. */
export function parsePrompt(body: Record<string, unknown>): ParsedTextField {
  const prompt = trimString(body.prompt);
  if (prompt) return { value: prompt, source: 'prompt' };
  const input = trimString(body.input);
  if (input) return { value: input, source: 'input' };
  return { value: '', source: null };
}

/** Accept `lang` or `language`. Defaults to English. */
export function parseLang(body: Record<string, unknown>): Language {
  const raw = body.lang ?? body.language;
  if (raw === 'en' || raw === 'tr' || raw === 'de' || raw === 'ja') return raw;
  return 'en';
}

/** Safe dev logging — field source and length only, never full user input. */
export function logNormalizedInput(endpoint: string, source: ParsedTextField['source'], length: number): void {
  if (process.env.NODE_ENV === 'production') return;
  console.info(`[API] ${endpoint}: using "${source ?? 'none'}" (${length} chars)`);
}
