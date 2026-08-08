import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { canUseLiveAi, getHealthProvider, getServerPort, isBillableAiAllowed } from './env.js';
import { aiRouter, healthRouter } from './routes/api.js';

const app = express();
const port = getServerPort();

app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

/** Malformed JSON → JSON 400, never HTML */
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  const isJsonParseError =
    err instanceof SyntaxError ||
    (typeof err === 'object' &&
      err !== null &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.parse.failed');

  if (isJsonParseError) {
    return res.status(400).json({
      error: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    });
  }
  next(err);
});

app.use('/api', healthRouter);
app.use('/api/ai', aiRouter);

/** Unknown API routes → JSON 404 */
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found', code: 'NOT_FOUND' });
});

app.listen(port, () => {
  console.info(`[Aether API] Listening on http://localhost:${port}`);
  console.info(`[Aether API] Billable AI allowed: ${isBillableAiAllowed()}`);
  console.info(`[Aether API] Live AI enabled: ${canUseLiveAi()}`);
  console.info(`[Aether API] Provider mode: ${getHealthProvider()}`);
});
