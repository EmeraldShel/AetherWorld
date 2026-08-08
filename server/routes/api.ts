import { Router, Request, Response } from 'express';
import {
  canUseLiveAi,
  getHealthProvider,
  getOpenRouterModel,
  isAiConfigured,
  isBillableAiAllowed,
} from '../env.js';
import { generateImage, generateResearch, generateUniverse, OpenRouterError } from '../aiService.js';
import { logNormalizedInput, parseLang, parsePrompt, parseQuery, parseTheme } from '../parseRequest.js';
import {
  buildImageFixture,
  buildResearchFixture,
  buildUniverseFixture,
} from '../../shared/fixtures.js';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  const provider = getHealthProvider();
  res.json({
    ok: true,
    aiConfigured: isAiConfigured(),
    billableAiAllowed: isBillableAiAllowed(),
    liveAiEnabled: canUseLiveAi(),
    model: getOpenRouterModel(),
    provider: provider === 'openrouter' ? 'openrouter' : 'fixture',
  });
});

export const aiRouter = Router();

function bodyRecord(req: Request): Record<string, unknown> {
  return req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
}

function handleAiError(res: Response, error: unknown) {
  if (error instanceof OpenRouterError) {
    return res.status(error.status).json({
      error: error.message,
      code: error.code,
    });
  }
  console.error('[API] Unexpected error');
  return res.status(500).json({ error: 'Internal server error', code: 'INTERNAL' });
}

aiRouter.post('/generate-universe', async (req: Request, res: Response) => {
  try {
    const body = bodyRecord(req);
    const { value: theme, source } = parseTheme(body);
    const lang = parseLang(body);

    logNormalizedInput('POST /api/ai/generate-universe', source, theme.length);

    if (!theme) {
      return res.status(400).json({
        error: 'theme or input is required',
        code: 'INVALID_INPUT',
      });
    }

    // Phase 0 default: fixtures (non-billable)
    if (!canUseLiveAi()) {
      if (isBillableAiAllowed() && !isAiConfigured()) {
        return res.status(503).json({
          error: 'Billable AI is enabled but OPENROUTER_API_KEY is missing',
          code: 'AI_NOT_CONFIGURED',
        });
      }
      return res.json(buildUniverseFixture(theme, lang));
    }

    const data = await generateUniverse(theme, lang);
    res.json(data);
  } catch (error) {
    handleAiError(res, error);
  }
});

aiRouter.post('/research', async (req: Request, res: Response) => {
  try {
    const body = bodyRecord(req);
    const { value: query, source } = parseQuery(body);
    const lang = parseLang(body);

    logNormalizedInput('POST /api/ai/research', source, query.length);

    if (!query) {
      return res.status(400).json({
        error: 'query or input is required',
        code: 'INVALID_INPUT',
      });
    }

    if (!canUseLiveAi()) {
      if (isBillableAiAllowed() && !isAiConfigured()) {
        return res.status(503).json({
          error: 'Billable AI is enabled but OPENROUTER_API_KEY is missing',
          code: 'AI_NOT_CONFIGURED',
        });
      }
      return res.json(buildResearchFixture(query, lang));
    }

    const data = await generateResearch(query, lang);
    res.json(data);
  } catch (error) {
    handleAiError(res, error);
  }
});

aiRouter.post('/generate-image', async (req: Request, res: Response) => {
  try {
    const body = bodyRecord(req);
    const { value: prompt, source } = parsePrompt(body);
    const aspectRatio = body.aspectRatio;
    const validAspect = aspectRatio === '9:16' || aspectRatio === '16:9' ? aspectRatio : '1:1';

    logNormalizedInput('POST /api/ai/generate-image', source, prompt.length);

    if (!prompt) {
      return res.status(400).json({
        error: 'prompt or input is required',
        code: 'INVALID_INPUT',
      });
    }

    if (!canUseLiveAi()) {
      if (isBillableAiAllowed() && !isAiConfigured()) {
        return res.status(503).json({
          error: 'Billable AI is enabled but OPENROUTER_API_KEY is missing',
          code: 'AI_NOT_CONFIGURED',
        });
      }
      return res.json({ imageUrl: buildImageFixture(prompt, validAspect), kind: 'palette-swatch' });
    }

    const imageUrl = await generateImage(prompt, validAspect);
    res.json({ imageUrl, kind: 'palette-swatch' });
  } catch (error) {
    handleAiError(res, error);
  }
});
