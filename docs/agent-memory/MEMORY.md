---
name: rakit-fe-react-memory-index
description: "Routing index for rakit-fe-react shared cross-agent project memory"
type: index
---

# rakit-fe-react Shared Project Memory

Client-neutral, Git-tracked project memory for the `@rakit/fe-react` internal React UI & application framework. Keep each client's native memory enabled separately.

## Trust Order

1. Current code, Git history, `tsc --noEmit`, `vitest run`, and `vite build`.
2. Verified topics linked below.
3. Client-native memory (candidates only until verified).

## Topics

- [Architecture, Theming & Rakit Protocol v1 Client](topics/architecture-and-protocol.md) — Read when changing theme CSS Variables, `createRakitClient`, `DataGrid`/`FilterBar`, `useRakitForm`, `useRakitStream`, or `PrintSheet`. <!-- cues: css variables, theme, datagrid, filterbar, tanstack query, react-hook-form, zod, 422, sse ticket, printsheet, 58mm, 80mm, src/theme/, src/types/, src/client/, src/hooks/, src/components/ -->
- [Library Build, Exports & Vitest Gotchas](topics/build-and-testing-gotchas.md) — Read before modifying `vite.config.ts`, `package.json` exports/peerDependencies, Tailwind v4 CSS outputs, or async React component tests. <!-- cues: vite build, index.css, styles.css, tailwind.css, dark mode, custom-variant, exports, peerDependencies, externals, vitest, act, tailwind v4, package.json, vite.config.ts, vitest.config.ts, tests/ -->

## Active handoffs

<!-- cross-agent-handoffs:start -->
- None.
<!-- cross-agent-handoffs:end -->
