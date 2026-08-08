import { Language, ResearchData, UniverseData } from '../../types';
import {
  buildImageFixture,
  buildResearchFixture,
  buildUniverseFixture,
} from '../../shared/fixtures';
import { AIProvider } from './types';

export const mockProvider: AIProvider = {
  name: 'mock',

  async generateUniverseData(theme: string, lang: Language = 'en'): Promise<UniverseData> {
    await new Promise((r) => setTimeout(r, 200));
    return buildUniverseFixture(theme, lang);
  },

  async generateResearch(query: string, lang: Language = 'en'): Promise<ResearchData> {
    await new Promise((r) => setTimeout(r, 200));
    return buildResearchFixture(query, lang);
  },

  async generateUniverseImage(
    prompt: string,
    aspectRatio: '1:1' | '9:16' | '16:9' = '1:1'
  ): Promise<string | null> {
    await new Promise((r) => setTimeout(r, 100));
    return buildImageFixture(prompt, aspectRatio);
  },
};
