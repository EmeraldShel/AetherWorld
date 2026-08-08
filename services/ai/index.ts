import { Language, ResearchData, UniverseData } from '../../types';
import { getAiProviderPreference } from '../../utils/env';
import { apiProvider, ApiProviderError } from './apiProvider';
import { mockProvider } from './mockProvider';
import { AIProvider, AIProviderName } from './types';

/** Phase 0: mock is default; api only when VITE_AI_PROVIDER=api. */
function selectProvider(): AIProvider {
  const preference = getAiProviderPreference();
  if (preference === 'api') return apiProvider;
  return mockProvider;
}

export function getActiveProviderName(): AIProviderName {
  return selectProvider().name;
}

export function isOfflineMode(): boolean {
  return getActiveProviderName() === 'mock';
}

export async function generateUniverseData(theme: string, lang: Language = 'en'): Promise<UniverseData> {
  return selectProvider().generateUniverseData(theme, lang);
}

export async function generateResearch(query: string, lang: Language = 'en'): Promise<ResearchData> {
  return selectProvider().generateResearch(query, lang);
}

export async function generateUniverseImage(
  prompt: string,
  aspectRatio: '1:1' | '9:16' | '16:9' = '1:1'
): Promise<string | null> {
  return selectProvider().generateUniverseImage(prompt, aspectRatio);
}

export { fetchAiHealth, ApiProviderError } from './apiProvider';
export type { AiHealthStatus } from './apiProvider';
export type { AIProvider, AIProviderName } from './types';
