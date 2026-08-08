import { Language, ResearchData, UniverseData } from '../../types';
import type {
  GenerateImageRequest,
  GenerateUniverseRequest,
  ResearchRequest,
} from '../../shared/apiContract';
import { AIProvider } from './types';

export class ApiProviderError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = 'ApiProviderError';
  }
}

async function apiFetch<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const msg =
      typeof data.message === 'string'
        ? data.message
        : typeof data.error === 'string'
          ? data.error
          : 'AI request failed';
    throw new ApiProviderError(msg, response.status, data.code ?? data.error);
  }

  return data as T;
}

export const apiProvider: AIProvider = {
  name: 'api',

  async generateUniverseData(theme: string, lang: Language = 'en'): Promise<UniverseData> {
    const body: GenerateUniverseRequest = { theme, lang };
    return apiFetch<UniverseData>('/api/ai/generate-universe', body);
  },

  async generateResearch(query: string, lang: Language = 'en'): Promise<ResearchData> {
    const body: ResearchRequest = { query, lang };
    return apiFetch<ResearchData>('/api/ai/research', body);
  },

  async generateUniverseImage(
    prompt: string,
    aspectRatio: '1:1' | '9:16' | '16:9' = '1:1'
  ): Promise<string | null> {
    const body: GenerateImageRequest = { prompt, aspectRatio };
    const result = await apiFetch<{ imageUrl?: string }>('/api/ai/generate-image', body);
    return result.imageUrl ?? null;
  },
};

export interface AiHealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  billableAiAllowed?: boolean;
  liveAiEnabled?: boolean;
  model: string;
  provider: 'openrouter' | 'fixture' | 'mock';
}

export async function fetchAiHealth(): Promise<AiHealthStatus | null> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) return null;
    return (await response.json()) as AiHealthStatus;
  } catch {
    return null;
  }
}
