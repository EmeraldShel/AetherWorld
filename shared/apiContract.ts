import { Language } from '../types.js';

/** POST /api/ai/generate-universe — accepts theme or input; lang or language */
export interface GenerateUniverseRequest {
  theme?: string;
  input?: string;
  lang?: Language | string;
  language?: Language | string;
  /** Accepted for compatibility; ignored by the server */
  mode?: string;
}

/** POST /api/ai/research — accepts query or input; lang or language */
export interface ResearchRequest {
  query?: string;
  input?: string;
  lang?: Language | string;
  language?: Language | string;
  mode?: string;
}

/** POST /api/ai/generate-image — accepts prompt or input */
export interface GenerateImageRequest {
  prompt?: string;
  input?: string;
  aspectRatio?: '1:1' | '9:16' | '16:9';
}

export type ParsedTextSource = 'theme' | 'input' | 'query' | 'prompt' | null;

export interface ParsedTextField {
  value: string;
  source: ParsedTextSource;
}
