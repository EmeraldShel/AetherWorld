import {
  canUseLiveAi,
  getOpenRouterApiKey,
  getOpenRouterAppName,
  getOpenRouterModel,
  getOpenRouterSiteUrl,
  isBillableAiAllowed,
} from './env.js';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';
const DEFAULT_TIMEOUT_MS = 120_000;

export class OpenRouterError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = 'OpenRouterError';
  }
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: { content?: string };
  }>;
  error?: { message?: string; code?: string };
}

function sanitizeErrorMessage(raw: string): string {
  return raw
    .replace(/sk-or-v1-[A-Za-z0-9_-]+/g, '[redacted]')
    .replace(/Bearer\s+\S+/gi, '[redacted]')
    .replace(/[A-Za-z0-9_-]{24,}/g, '[redacted]')
    .slice(0, 300);
}

/**
 * Live OpenRouter chat completion.
 * Hard-gated: requires AETHERWORLD_ALLOW_BILLABLE_AI=true and a server-side key.
 */
export async function chatCompletion(
  messages: ChatMessage[],
  options?: { timeoutMs?: number; jsonMode?: boolean }
): Promise<string> {
  if (!isBillableAiAllowed()) {
    throw new OpenRouterError(
      'Billable AI is disabled. Set AETHERWORLD_ALLOW_BILLABLE_AI=true to enable.',
      403,
      'BILLABLE_AI_DISABLED'
    );
  }

  if (!canUseLiveAi()) {
    throw new OpenRouterError('OpenRouter API key is not configured', 503, 'AI_NOT_CONFIGURED');
  }

  const apiKey = getOpenRouterApiKey();
  if (!apiKey) {
    throw new OpenRouterError('OpenRouter API key is not configured', 503, 'AI_NOT_CONFIGURED');
  }

  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const body: Record<string, unknown> = {
      model: getOpenRouterModel(),
      messages,
    };
    if (options?.jsonMode) {
      body.response_format = { type: 'json_object' };
    }

    const response = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': getOpenRouterSiteUrl(),
        'X-Title': getOpenRouterAppName(),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const data = (await response.json()) as ChatCompletionResponse;

    if (!response.ok) {
      const msg = sanitizeErrorMessage(data.error?.message || `OpenRouter request failed (${response.status})`);
      console.error('[OpenRouter] Error', { status: response.status, code: data.error?.code });
      throw new OpenRouterError(msg, response.status, data.error?.code);
    }

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new OpenRouterError('Empty response from OpenRouter', 502, 'EMPTY_RESPONSE');
    }

    console.info('[OpenRouter] Success', { status: response.status, model: getOpenRouterModel() });
    return content;
  } catch (error) {
    if (error instanceof OpenRouterError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new OpenRouterError('OpenRouter request timed out', 504, 'TIMEOUT');
    }
    const msg = error instanceof Error ? sanitizeErrorMessage(error.message) : 'Unknown OpenRouter error';
    throw new OpenRouterError(msg, 500, 'INTERNAL');
  } finally {
    clearTimeout(timeout);
  }
}
