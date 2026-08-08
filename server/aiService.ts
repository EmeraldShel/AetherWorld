import { Language } from '../types.js';
import { chatCompletion, OpenRouterError } from './openrouter.js';
import { parseJsonSafe } from './parseJson.js';
import {
  getLanguageInstruction,
  IMAGE_META_SYSTEM_PROMPT,
  RESEARCH_SYSTEM_PROMPT,
  UNIVERSE_SYSTEM_PROMPT,
} from './prompts.js';
import { normalizeResearchData, normalizeUniverseData } from './normalize.js';
import { buildImageFixture } from '../shared/fixtures.js';

/**
 * Live OpenRouter universe generation (billable — caller must gate with canUseLiveAi).
 */
export async function generateUniverse(theme: string, lang: Language) {
  const langInstruction = getLanguageInstruction(lang);
  const content = await chatCompletion(
    [
      { role: 'system', content: UNIVERSE_SYSTEM_PROMPT },
      { role: 'user', content: `Generate a Universe Pack for the theme: "${theme}". ${langInstruction}` },
    ],
    { jsonMode: true }
  );

  try {
    const parsed = parseJsonSafe<unknown>(content);
    return normalizeUniverseData(parsed, theme);
  } catch {
    throw new OpenRouterError('AI returned malformed universe JSON', 502, 'PARSE_ERROR');
  }
}

export async function generateResearch(query: string, lang: Language) {
  const langInstruction = getLanguageInstruction(lang);
  const content = await chatCompletion(
    [
      { role: 'system', content: RESEARCH_SYSTEM_PROMPT },
      { role: 'user', content: `Perform world-building research on: "${query}". ${langInstruction}` },
    ],
    { jsonMode: true }
  );

  try {
    const parsed = parseJsonSafe<unknown>(content);
    return normalizeResearchData(parsed, query);
  } catch {
    throw new OpenRouterError('AI returned malformed research JSON', 502, 'PARSE_ERROR');
  }
}

/**
 * Live path still returns a palette SVG swatch (not cinematic artwork).
 * Real image models are a future milestone — see STATUS.md.
 */
export async function generateImage(
  prompt: string,
  aspectRatio: '1:1' | '9:16' | '16:9'
): Promise<string> {
  const content = await chatCompletion(
    [
      { role: 'system', content: IMAGE_META_SYSTEM_PROMPT },
      { role: 'user', content: `Visual prompt: ${prompt}. Aspect ratio: ${aspectRatio}.` },
    ],
    { jsonMode: true, timeoutMs: 30_000 }
  );

  // Even with live AI, Phase 0 image output is a palette swatch derived from colors.
  // Future: replace with a real image model while keeping honesty labels until then.
  try {
    const meta = parseJsonSafe<{ primaryColor?: string; secondaryColor?: string; label?: string }>(content);
    const label = meta.label || 'Palette swatch';
    return buildImageFixture(`${label}:${meta.primaryColor || ''}:${prompt}`, aspectRatio);
  } catch {
    return buildImageFixture(prompt, aspectRatio);
  }
}

export { OpenRouterError };
