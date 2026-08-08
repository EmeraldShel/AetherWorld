# AetherWorld

AI-assisted universe pack generator (Concept Forge + Reality Anchor).

**Phase 0 recovery baseline:** reproducible local builds with **fixture/mock AI by default**. No billable provider calls unless explicitly opted in.

## Requirements

- Node.js **20+** (see `.nvmrc`)
- npm (single lockfile: `package-lock.json`)

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

Defaults:

- Frontend AI provider: **mock fixtures**
- Server AI endpoints: **fixtures** unless `AETHERWORLD_ALLOW_BILLABLE_AI=true` **and** `OPENROUTER_API_KEY` is set
- Firebase: optional (demo login works via localStorage)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite client + API server |
| `npm run build` | `build:web` + `build:server` |
| `npm run build:web` | Frontend production build |
| `npm run build:server` | Compile Express API to `dist-server/` |
| `npm start` | Run compiled API (`node dist-server/server/index.js`) |
| `npm run typecheck` | Frontend + server TypeScript |
| `npm run lint` | TypeScript lint (noEmit) |
| `npm test` | Non-billable Vitest suite |
| `npm run verify` | lint + typecheck + test + build |

## Environment

See `.env.example`. Critical:

```env
AETHERWORLD_ALLOW_BILLABLE_AI=false
OPENROUTER_API_KEY=
```

**Never** put OpenRouter keys in `VITE_*` variables. Secrets stay on the server.

## Architecture

```
React UI → services/ai (mock default | api) → /api proxy → Express
                                              ↓
                                    fixtures (default)
                                    OpenRouter (opt-in only)
```

Provider classification is documented in `STATUS.md`.

## Product honesty (Phase 0)

- Chronicles are **in-universe / unverified**, not live news
- Products are **concepts** — no Acquire / live prices / purchase URLs
- Visuals are **SVG palette swatches**, not cinematic AI art
- Intended future live search/commerce/image models are deferred — see `STATUS.md`

## API

| Method | Path | Notes |
|--------|------|-------|
| GET | `/api/health` | `{ ok, aiConfigured, billableAiAllowed, liveAiEnabled, model, provider }` |
| POST | `/api/ai/generate-universe` | `theme` or `input`; `lang` or `language` |
| POST | `/api/ai/research` | `query` or `input` |
| POST | `/api/ai/generate-image` | `prompt` or `input` → `{ imageUrl, kind }` |

## Security

- `.env.local` is gitignored
- Billable calls hard-gated
- Errors are sanitized (no key leakage)

## Development language

English for code, docs, prompts, and default UI. Localized UI/content: English, Turkish, German, Japanese.
