---
name: typescript-coding-standards
description: >-
  TypeScript (~6.0.3, strict: true) and React 19.3.0 coding standards for this
  Expo (~58.1.1) and React Native (0.88.1) codebase. Activate whenever writing,
  refactoring, or reviewing TypeScript/TSX code, types, async handlers, or hooks.
---

# TypeScript Coding Standards

Maintain strict type safety, small single-purpose units, and explicit error handling in this TypeScript `~6.0.3` (`strict: true` extending `expo/tsconfig.base`), React `19.3.0`, and React Native `0.88.1` repository.

## Repository Context

- Type checking runs via `npm run typecheck` (`tsc --noEmit`).
- `eslint` and `prettier` are **not** currently configured in `package.json`; check `package.json` before assuming lint/format scripts exist, and match the formatting already used in `src/` and `app/` (2-space indent, single quotes, trailing commas, semicolons).

## Type Safety Rules

1. **No `any` or unsafe casts**:
   - Avoid `any`, `as any`, `as never` (e.g., replace `router.push(route as never)` with typed `Href` routes), and double casts (`as unknown as T`).
   - Do not use `@ts-ignore` or `@ts-expect-error` to silence compiler errors; fix the underlying type. If an external library bug forces `@ts-expect-error`, add a short comment explaining why and what removes it.
2. **Meaningful, narrow types**:
   - Define explicit prop types, discriminated unions for async/UI states, and narrow return types on exported functions and hooks.
   - Derive types from canonical definitions (e.g., route IDs, store slices, or schema validators) instead of duplicating string unions.

## Structure & Async Discipline

3. **Small, single-purpose functions and components**:
   - Keep components and hooks focused on one responsibility with shallow nesting and early returns. Extract helper functions or subcomponents before a file or component grows unwieldy.
4. **Explicit async error handling**:
   - Wrap `async`/`await` calls in `try`/`catch`, surface typed/normalized errors to state, and clean up timers/subscriptions/abort controllers on unmount.
   - Never swallow errors with empty `catch {}` blocks or `.catch(() => {})`.
5. **Consistency**:
   - Follow existing project naming (`PascalCase` components, `camelCase` hooks/functions/tokens, `useAppStore` selector pattern) and keep imports clean with no unused symbols or dead commented code.
