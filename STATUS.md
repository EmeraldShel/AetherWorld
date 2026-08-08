# AetherWorld — Phase 0 Status

Last updated: Phase 0 recovery baseline close.

## Verdict target

Recover a clean, reproducible, non-billable development baseline without
redesigning the product or expanding scope.

## Provider classification

| Implementation | Classification | Notes |
|----------------|----------------|-------|
| `services/ai/mockProvider.ts` | **active** | Default Phase 0 text/research/image fixtures |
| `services/ai/apiProvider.ts` | **active** | Client → local `/api` proxy |
| `server/openrouter.ts` + `server/aiService.ts` | **active (gated)** | Live OpenRouter path; blocked unless `AETHERWORLD_ALLOW_BILLABLE_AI=true` and key present |
| `server` fixture responses | **active** | Served when billable AI is disabled |
| `legacy/providers/geminiProvider.ts` | **legacy but valuable** | Quarantined Google Gemini path; not used at runtime |
| `services/geminiService.ts` | **placeholder** | Compatibility re-export shim → `services/ai` |
| Firebase Auth/Firestore | **optional / inactive by default** | Lazy init; demo login uses localStorage |

## Phase 0 defaults

- `AETHERWORLD_ALLOW_BILLABLE_AI=false`
- Frontend AI preference defaults to **mock**
- Server AI endpoints return **fixtures** when billable AI is disabled
- No OpenRouter / Gemini / paid calls during verify
- Billable hard-gate: live calls require opt-in **and** server-side key

## Product honesty (current UI)

- News/chronicles are labeled as **in-universe / unverified**, not live news
- Products are labeled as **concepts** (no Acquire / purchase URLs / prices)
- Visual outputs are labeled as **palette placeholder swatches** (SVG), not cinematic AI art
- Intended future: live search, verified commerce, real image models — not enabled yet

## Known external runtime dependencies

- Google Fonts CDN (typography)
- Tailwind is bundled via local Vite plugin (CDN import map removed)

## Auth / persistence

- Authoritative session: `services/session` (`demo` | `firebase` | null)
- Demo mode: localStorage session (`aetherworld.session.v1`) + local universes (`aetherworld.universes.v1:<userId>`)
- Demo entry does **not** require Firebase and does **not** mutate `auth.currentUser`
- Real Firebase: optional via `VITE_FIREBASE_*` — not required for Phase 0

## Visual acceptance

- Status: **human_visual_acceptance_pending** (demo auth repair engineering complete; browser confirmation pending)
- Defect addressed: demo mode blocked by Firebase/`auth.currentUser` coupling
- Automated browser tooling was unavailable during Phase 0 close
- Engineering fixture API checks passed; UI screenshot pass remains a human check

## Known remaining limitations

- Google Fonts still loaded from CDN
- Firebase remains an optional client dependency (lazy / unused by default)
- Live image models not implemented (palette SVG swatches only)
- Visual regression acceptance not automated

## Recovery baseline

- Tag: `phase0-recovery-baseline` (`git rev-parse phase0-recovery-baseline`)
- Commit subject: `chore: establish AetherWorld recovery baseline`
- Clean-clone proof: **passed** — sibling clone, `npm ci` only (not `npm install`), fixture production server exercised

## Phase 0 verification (recorded)

| Check | Result |
|-------|--------|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | pass — 20 tests |
| `npm run build:web` | pass |
| `npm run build:server` | pass |
| `npm run verify` | pass |
| Clean clone `npm ci` | pass |
| Fixture health | `{ provider: "fixture", billableAiAllowed: false, liveAiEnabled: false }` |
| Billable provider calls | none in fixture mode |
| Secrets tracked | no — `.env.local` / `node_modules` / `dist*` / `audit/` ignored |
| Visual acceptance | human_visual_acceptance_pending |
