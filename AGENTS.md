# AGENTS.md — rakit-fe-react Repository Instructions

## Shared Project Memory

- Keep your client's native/auto-memory enabled separately; never merge or copy another client's native store.
- Read [docs/agent-memory/MEMORY.md](docs/agent-memory/MEMORY.md) first when you need theme/CSS export rules, `Rakit Protocol v1` conventions, or Vite/Vitest gotchas, then open only relevant topic files.
- Trust order for mutable facts: (1) live code, Git, `npm run typecheck`, `npm test`, and `npm run build`; (2) `docs/agent-memory/`; (3) client-native memory as candidates only.
- Promote verified durable decisions or costly lessons via `cross-agent-memory`; use `cross-agent-handoff` only for explicit WIP transfers.

## Normative Engineering Rules

1. **Strict Type Safety & Tests:** Every change must pass `npm run typecheck` (`tsc --noEmit`), `npm test` (`vitest run`), and `npm run build` (`vite build`).
2. **Tailwind Anti-Collision & Theming:** Style every component via CSS Variables (`--rakit-*`) and merge external `className` props with `cn()` (`clsx` + `tailwind-merge`). Never hardcode product-specific brand colors inside primitives.
3. **Controlled DataGrid:** Keep `DataGrid` strictly controlled (`data`, `pagination`, `loading`, `query`, `onQueryChange`) rather than hardcoding raw `fetch` calls inside the table; pair it with `useRakitList` (TanStack Query v5).
4. **Protocol Parity:** Keep `serializeListQuery`, `parseListQuery`, `RakitApiError`, and `useRakitForm` (`422` `fieldErrors` mapping) 1:1 aligned with `rakit-be-rust`.
