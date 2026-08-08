# Legacy providers

## geminiProvider.ts

**Classification:** legacy but valuable
**Runtime status:** unused in Phase 0

The active AI path is:

1. `services/ai/mockProvider.ts` (default fixtures)
2. `services/ai/apiProvider.ts` → Express `/api/ai/*`
3. Server fixtures when `AETHERWORLD_ALLOW_BILLABLE_AI` is false
4. Optional OpenRouter when billable AI is explicitly enabled

Do not import legacy providers from `App.tsx` or `services/ai/index.ts`.
