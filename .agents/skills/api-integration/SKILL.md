---
name: api-integration
description: >-
  API client, data fetching, validation, and async UI state guidelines for this
  Expo (~58.1.1) and React Native (0.88.1) app. Use this skill when connecting
  screens or Zustand stores to backend endpoints, replacing static data in
  src/data/, handling auth headers, or designing loading/empty/offline/error
  states.
---

# API Integration

Design and implement typed, resilient network boundaries for this Expo SDK 58 (`~58.1.1`), React Native `0.88.1`, TypeScript `~6.0.3` (`strict: true`) application. Always inspect `package.json` before importing or recommending HTTP/query/validation libraries—do not assume uninstalled packages exist.

## Current Project Baseline

- **Current state**: Static offline demo (`src/data/screens.ts` + `src/store/appStore.ts` using `zustand` `^5.1.0`).
- **Not currently installed**: `@tanstack/react-query`, `axios`, `zod`, `expo-secure-store`, `@react-native-community/netinfo`.
- **Available built-in**: Global `fetch` (with `AbortController` support in React Native `0.88.1`).

## Typed API Boundaries

1. **Centralize the HTTP client** (e.g., `src/lib/apiClient.ts`):
   - Configure base URL from `EXPO_PUBLIC_API_URL` (never hardcode production/staging secrets), request timeouts via `AbortController`, and consistent JSON headers.
   - Define typed request/response DTOs and normalized `ApiError` types (`status`, `code`, `message`, `isNetworkError`).
   - Validate untrusted server payloads at the boundary (type guards or `zod` if installed) before passing data into UI or Zustand stores.
2. **Keep screens thin**:
   - Screens in `app/` must not call `fetch` directly. Put endpoint functions in a dedicated API/service module and expose them via hooks or store actions.
3. **Auth & credential safety**:
   - Inject bearer tokens inside the API client from `expo-secure-store` (install via `npx expo install expo-secure-store` when adding real auth—**requires a native rebuild**).
   - Never store tokens in `AsyncStorage` or commit API keys/secrets.
   - Never log `Authorization` headers, refresh tokens, OTPs, or sensitive user payloads.

## Explicit Async UI States

Every screen or component consuming API data must explicitly handle all four states:
- **Loading**: skeleton or spinner (use skeletons for content loads > ~300 ms; disable submit buttons during mutations to prevent double submits).
- **Empty**: clear explanation and a primary next action (e.g., refresh, clear filters, or start practice).
- **Offline**: detect network/timeout failures cleanly (or use `@react-native-community/netinfo` if installed—note native rebuild requirement) and show cached/static fallback data when appropriate with an offline banner and retry action.
- **Error**: human-readable message mapped from `ApiError` + a retry callback; never render raw stack traces or backend error dumps.

## Dependency & Verification Rules

- If adding `@tanstack/react-query`, `zod`, `expo-secure-store`, or `@react-native-community/netinfo`, install with `npx expo install <pkg>` and run `npx expo-doctor` to verify Expo SDK 58 / RN 0.88.1 compatibility.
- Warn explicitly when a newly added package contains native code and **requires a native rebuild** (`npx expo run:android|ios` or `eas build --profile development`).
- Run `npm run typecheck`, lint (if configured), and focused tests mocking at the `fetch` / API client boundary (including regression tests for bug fixes).
- Verify Android/iOS behavior (timeouts, offline state, retry flow) as appropriate, and **never claim any check passed unless you actually ran it**.
