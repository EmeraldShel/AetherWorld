/**
 * LEGACY ARCHIVE — Google Gemini provider.
 * Classification: legacy but valuable. Not imported by Phase 0 runtime entry points.
 * Requires optional dependency `@google/genai` if revived.
 * @see STATUS.md
 */
import type { Language, ResearchData, UniverseData } from '../../types';

export type LegacyAIProvider = {
  readonly name: 'gemini';
  generateUniverseData(theme: string, lang?: Language): Promise<UniverseData>;
  generateResearch(query: string, lang?: Language): Promise<ResearchData>;
  generateUniverseImage(
    prompt: string,
    aspectRatio?: '1:1' | '9:16' | '16:9'
  ): Promise<string | null>;
};

/**
 * Factory retained for future opt-in. Throws until `@google/genai` is restored
 * and billable Gemini access is explicitly designed.
 */
export function createGeminiProvider(_apiKey: string): LegacyAIProvider {
  throw new Error(
    'Gemini provider is quarantined in Phase 0. See legacy/providers/ and STATUS.md.'
  );
}

export const LEGACY_GEMINI_NOTES = `
Original implementation used @google/genai with googleSearch tools and
gemini-2.5-flash / gemini-2.5-flash-image models. It constructed GoogleGenAI
at provider creation time (not module import) and returned UniverseData /
ResearchData / base64 image data URLs.

To revive:
1. Add @google/genai dependency intentionally.
2. Gate behind AETHERWORLD_ALLOW_BILLABLE_AI (or a Gemini-specific flag).
3. Keep keys server-side only — do not restore browser VITE_ Gemini keys.
`;
