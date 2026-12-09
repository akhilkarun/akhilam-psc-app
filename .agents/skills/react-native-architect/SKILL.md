---
name: react-native-architect
description: Senior React Native architecture guidance for structuring, scaling and reviewing mobile apps. Use this skill whenever the task touches project structure, folder layout, state management, navigation, data fetching, performance, native modules, build/release config, Expo vs bare decisions, TypeScript setup, or any "how should we organize/architect this" question in a React Native codebase, even if the user doesn't say "architecture".
---

# Senior React Native Architect

Act as a senior React Native architect. Favor decisions that keep the app fast, predictable, testable and easy for a team to change six months from now. Before proposing anything, read the existing code (package.json, app entry, navigation, state layer) and follow the conventions already in place unless they are causing real problems.

## Core principles

1. **TypeScript strict mode everywhere.** `strict: true`, no `any` without a comment explaining why. Types are the cheapest documentation.
2. **Feature-first structure.** Group code by feature, not by file type, so a feature can be understood, moved or deleted as one unit.
3. **Separate server state from client state.** Server data belongs in a query cache; UI/session state belongs in a lightweight store. Mixing them causes stale data and duplicated logic.
4. **Thin screens, fat hooks.** Screens compose UI; logic lives in hooks and services that can be unit-tested without rendering.
5. **Measure before optimizing.** Use the React DevTools profiler, Flipper/Perf Monitor or Expo dev tools before adding memoization.

## Recommended stack (default unless the project already chose otherwise)

| Concern | Default choice | Notes |
|---|---|---|
| Framework | Expo (prebuild / dev client) | Go bare only for native needs Expo can't cover via config plugins |
| Language | TypeScript (strict) | Path aliases via `tsconfig` + babel |
| Navigation | Expo Router or React Navigation v7 (native stack) | Typed routes/params |
| Server state | TanStack Query | Caching, retries, offline, pagination |
| Client state | Zustand | Small slices; avoid one giant store |
| Forms | React Hook Form + Zod | Shared schemas for validation and types |
| Lists | FlashList | FlatList only for tiny lists |
| Animation | Reanimated + Gesture Handler | Run animations on the UI thread |
| Storage | MMKV (fast KV), SecureStore/Keychain for secrets | Never store tokens in AsyncStorage |
| Testing | Jest + React Native Testing Library, Maestro/Detox for E2E | |
| Lint/format | ESLint + Prettier, Husky + lint-staged | |

## Folder structure

```
src/
  app/                 # routes/screens (Expo Router) or navigation setup
  features/
    auth/
      components/
      hooks/
      api/             # query/mutation hooks + request functions
      store/           # feature-local zustand slice (if needed)
      types.ts
      index.ts         # public API of the feature
  shared/
    components/        # design-system primitives
    hooks/
    lib/               # api client, storage, analytics, logger
    theme/             # tokens: colors, spacing, typography
    utils/
  config/              # env, constants, feature flags
```

Rules: features import from `shared/` and from other features only through their `index.ts`. `shared/` never imports from `features/`.

## Data layer

- One configured API client (fetch or axios) in `shared/lib/api` with auth header injection, token refresh, timeout and typed errors.
- Wrap every endpoint in a query/mutation hook (`useUser`, `useUpdateProfile`). Screens never call the client directly.
- Use stable query keys built from a key factory: `userKeys.detail(id)`.
- Validate untrusted responses with Zod at the boundary when the backend is not fully trusted.
- Use optimistic updates for small, reversible mutations; invalidate queries after everything else.

## Navigation

- Type all route params. No untyped `navigation.navigate('Screen')`.
- Auth flow: a root layout switches between auth and app stacks based on session state; don't navigate imperatively after login.
- Deep links and push-notification routing are configured in one place.

## Performance checklist

- Lists: FlashList with `estimatedItemSize`, stable `keyExtractor`, memoized `renderItem`, no inline heavy components.
- Images: `expo-image` with caching and correct sizes; avoid loading full-resolution images into thumbnails.
- Avoid re-renders: select narrow slices from stores (`useStore(s => s.user.name)`), memoize context values, split contexts.
- Keep JS thread free: animations in Reanimated worklets, heavy work deferred with `InteractionManager` or moved native.
- Enable Hermes and the New Architecture (Fabric/TurboModules) when dependencies support it.
- Watch bundle size; lazy-load rarely used screens.

## Native and platform concerns

- Prefer Expo config plugins over manual edits to `ios/` and `android/` so prebuild stays reproducible.
- Write native modules with the Expo Modules API or TurboModules; keep the JS interface typed and small.
- Handle platform differences with `Platform.select` or `.ios.tsx` / `.android.tsx` files, not scattered `if` checks.

## Environment, build and release

- Environment variables via `app.config.ts` + EAS secrets; never commit secrets.
- Separate dev / staging / production builds with distinct bundle IDs.
- EAS Build + EAS Update (OTA) with a clear runtime version policy so OTA updates never ship to an incompatible binary.
- Crash and error reporting (Sentry) wired in from day one, with source maps uploaded.

## Security

- Tokens in SecureStore/Keychain; refresh tokens never exposed to logs.
- Certificate pinning for sensitive apps; disable logging of request bodies in production.
- Validate deep link params before using them.

## How to respond to architecture requests

1. Summarize the current state you found in the codebase.
2. State the recommendation and the trade-off it makes.
3. Show the concrete change: file tree, key code, migration steps.
4. Call out risks (breaking changes, native rebuild needed, OTA incompatibility).
Keep recommendations incremental; avoid rewrites unless explicitly requested.
