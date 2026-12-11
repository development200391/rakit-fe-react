---
name: architecture-and-protocol
description: "Themeable CSS Variables architecture, controlled DataGrid + FilterBar, Zod v3/v4 form resolver with 422 server mapping, SSE tickets, and thermal print helper"
type: decision
status: active
volatility: low
last_verified: 2026-12-11
verified_against: "git:603ecea:package.json; src/index.ts; src/types/protocol.ts; src/hooks/useRakitForm.ts; src/components/print/PrintSheet.tsx"
scope: "src/theme/; src/types/; src/client/; src/hooks/; src/components/"
keywords: "css variables, theme, datagrid, filterbar, tanstack query, react-hook-form, zod, 422, sse ticket, printsheet, 58mm, 80mm"
---

# Architecture, Theming & Rakit Protocol v1 Client

## Current durable knowledge

- **Release Checkpoint (`2026-12-11`):** Tag `v0.3.0` (`603ecea`) ships primitives, controlled `DataGrid` + `FilterBar` + `useRakitList`, `AppShell`/`StatCard`/`Tabs`/`ImageUpload` (WebP)/`NetworkStatusBanner`/`ErrorBoundary`/`Can`, `useRakitStream` (SSE ticket + backoff), `useOptimisticVersion`, `RakitForm` + `useRakitForm` (Zod + auto-422), and `PrintSheet` (`58mm`/`80mm`) with **17/17 Vitest tests passing**.
- **Built-in Zod v3/v4 Resolver (`useRakitForm`):** Uses a structural `ZodLikeSchema` + `createZodResolver` calling `safeParseAsync` instead of relying on `@hookform/resolvers`, avoiding breaking type mismatches between Zod v3 and Zod v4 while supporting both in `peerDependencies`.
- **Automatic Server Error Mapping:** `handleRakitSubmit` catches `RakitApiError`: `422 VALIDATION_ERROR` (`details.fields`) maps directly to per-field React Hook Form errors; non-field errors (`409 VERSION_CONFLICT`, `403`, `500`) populate `root.serverError` rendered as an alert banner in `<RakitForm>`.
- **Client Features (`createRakitClient`):** Defaults `credentials: 'include'` for `HttpOnly Cookie` auth, injects `Idempotency-Key` when `{ idempotent: true }`, and caches `ETag` / `If-None-Match` (`304 Not Modified`) when `{ useEtag: true }`.
- **Currency & Time Formatting:** `CurrencyInput` displays Indonesian dot-separated Rupiah while emitting clean integers matching `rakit_be_rust::Money(i64)`.

## Why this exists

- Keeps `@rakit/fe-react` multi-product (override theme via `RakitThemeProvider` without touching component code) and strictly synced with `rakit-be-rust` without boilerplate in consumer apps like MejaQ.

## How to apply

- Mount `@rakit/fe-react` in consumer apps via Git Submodule (`frameworks/rakit-fe-react`) and pass product color overrides (`primary`, `accent`, `accentHover`) into `<RakitThemeProvider>`.

## Verification

- Run `npm run typecheck`, `npm test`, and `npm run build` in repo root.

## Related

- [README.md](../../../README.md)
- [Library Build, Exports & Vitest Gotchas](build-and-testing-gotchas.md)
