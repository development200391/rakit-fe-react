---
name: build-and-testing-gotchas
description: "Vite 6 CSS output naming (dist/index.css), class-based dark variant for Tailwind v4 consumers, externalized peer dependencies, and Vitest act() hygiene for async SSE tests"
type: gotcha
status: active
volatility: medium
last_verified: 2026-12-12
verified_against: "git:603ecea:package.json; vite.config.ts; tests/v02.test.tsx; tests/v03.test.tsx; git:ac782e3:src/theme/tailwind.css, dist/index.css (:where(.dark,.dark *))"
scope: "package.json; vite.config.ts; vitest.config.ts; tests/"
keywords: "vite build, index.css, styles.css, tailwind.css, dark mode, custom-variant, exports, peerDependencies, externals, vitest, act, tailwind v4"
---

# Library Build, Exports & Vitest Gotchas

## Current durable knowledge

- **Vite 6 CSS Export Mapping:** Vite 6 library mode emits the compiled Tailwind v4 stylesheet as `dist/index.css` (not `dist/styles.css`). `package.json` explicitly maps `"./styles.css": "./dist/index.css"` and `"./tokens.css": "./src/theme/tokens.css"` so consumers can import either the full stylesheet or raw tokens cleanly.
- **Dark mode is class-based, Tailwind v4 is not by default:** `RakitThemeProvider` toggles `.dark` on `<html>`, but Tailwind v4 resolves `dark:` from `prefers-color-scheme`. Without `@custom-variant dark (&:where(.dark, .dark *));` every `dark:` utility (Badge, consumer pages) ignores the in-app toggle and leaks dark styles into the light theme on dark-OS devices. Since v0.5.1 the variant lives in `src/theme/tailwind.css` (export `./tailwind.css`, imported by `src/styles.css`); consumers import it right after `@import "tailwindcss";` instead of `tokens.css`. Vitest does not load CSS (`?raw` of a `.css` file is empty), so assert CSS content in the consumer or the built `dist/index.css` (`:where(.dark,.dark *)`).
- **Externalized Peer Dependencies:** `vite.config.ts` externalizes `react`, `react-dom`, `react/jsx-runtime`, `@tanstack/react-query`, `react-hook-form`, and `zod` so consumer apps never end up with duplicate React / QueryClient / FormContext instances.
- **Strict TypeScript (`noUnusedLocals`):** `tsconfig.json` enforces `noUnusedLocals: true` and `jsx: "react-jsx"`; avoid unused default `import React from 'react'` imports in `.tsx` files.
- **Vitest Async SSE Testing:** Triggering mock `EventSource` callbacks (`onopen`, custom event listeners) in tests must be wrapped inside React Testing Library `act(() => { ... })` to avoid noisy React state-update warnings.

## Why this exists

- The `dist/index.css` vs `styles.css` mismatch and `act(...)` warning were caught during `v0.1.0` and `v0.2.0` verification runs; preserving them here prevents regressions when updating Vite or adding components.

## How to apply

- Always inspect `dist/` after `npm run build` whenever editing `vite.config.ts` or `package.json` `exports`, and verify all 4 Vitest suites run with zero stderr warnings.

## Verification

- Verified `npm run typecheck` (0 errors), `npm test` (`17/17` passed, clean stderr), and `npm run build` (`dist/index.js`, `dist/index.css`, `dist/index.d.ts`) on `2026-12-11`.

## Related

- [vite.config.ts](../../../vite.config.ts)
- [Architecture, Theming & Rakit Protocol v1 Client](architecture-and-protocol.md)
