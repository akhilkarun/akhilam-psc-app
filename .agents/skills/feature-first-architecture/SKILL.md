---
name: feature-first-architecture
description: >-
  Incremental feature-first code organization for this Expo Router (~58.0.34)
  and React Native (0.88.1) repository. Activate when adding new screens,
  extracting logic from app/[screen].tsx, organizing hooks/services/stores, or
  planning where new modules belong.
---

# Feature-First Architecture

Evolve this codebase incrementally toward clean feature boundaries without imposing an unnecessary rewrite of the existing Expo Router demo.

## Repository Context

- **Current layout**:
  - `app/`: Expo Router entry and routes (`_layout.tsx`, `index.tsx`, `[screen].tsx`—currently 1,000+ lines).
  - `src/components/`: `AppPrimitives.tsx`, `BottomNavigation.tsx`.
  - `src/data/`: `screens.ts` (static demo data).
  - `src/store/`: `appStore.ts` (`zustand ^5.1.0`).
  - `src/theme.ts`: design tokens.
- Keep existing working files intact unless the task requires refactoring them; do not invent a brand-new folder structure for unrelated code.

## Boundaries & Dependency Direction

1. **Before adding a new module**, state the intended file placement and why it belongs there (`app/`, `src/features/<feature>/`, or `src/shared/`).
2. **Thin `app/` routes**:
   - Keep files in `app/` focused on route params, layout, and screen composition.
   - Move business logic, timers, form validation, and data fetching out of `app/[screen].tsx` into feature hooks (`useMockTest`, `useMentorChat`) or services.
3. **Feature modules (`src/features/<name>/`)**:
   - Group feature-specific `components/`, `hooks/`, `services/` (or `api/`), `store/`, and `types.ts` together, exposing a minimal public `index.ts`.
4. **Strict dependency direction**:
   - `app/` -> `src/features/*` and `src/components/`, `src/store/`, `src/theme.ts`.
   - `src/features/<A>/` -> `src/theme.ts`, `src/components/`, shared utilities, or another feature's public `index.ts` only when genuinely needed.
   - Shared modules (`src/theme.ts`, `src/components/`) must **never** import from `app/` or `src/features/*`.
5. **Prevent bloat and cycles**:
   - Avoid adding new screens into the monolithic `app/[screen].tsx` switch/branching when a dedicated Expo Router route or feature component is cleaner.
   - Never create circular imports (e.g., store <-> service <-> component) or giant catch-all `utils.ts` / `helpers.ts` files.
