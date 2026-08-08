import { Language, ResearchData, UniverseData } from '../../types';

export type AIProviderName = 'mock' | 'gemini' | 'api';

export interface AIProvider {
  readonly name: AIProviderName;
  generateUniverseData(theme: string, lang?: Language): Promise<UniverseData>;
  generateResearch(query: string, lang?: Language): Promise<ResearchData>;
  generateUniverseImage(
    prompt: string,
    aspectRatio?: '1:1' | '9:16' | '16:9'
  ): Promise<string | null>;
}
