---
name: api-and-data-security
description: >-
  API boundary security, response validation, auth lifecycle, and secret
  hygiene for this Expo (~58.1.1) and React Native (0.88.1) app. Activate when
  integrating backend APIs, handling auth/refresh tokens, parsing server
  payloads, or configuring environment variables.
---

# API & Data Security

Enforce secure, validated network and data boundaries when connecting this Expo SDK 58 (`~58.1.1`) and React Native `0.88.1` app to backend services. Inspect `package.json` before assuming any HTTP, validation, or secure-storage library is installed.

## Repository Context

- Currently an offline static demo (`src/data/screens.ts`, `src/store/appStore.ts` with `AsyncStorage` `2.2.0`).
- `axios`, `zod`, `@tanstack/react-query`, and `expo-secure-store` are **not** installed in `package.json`; global `fetch` + `AbortController` are available natively.

## API Boundary & Validation

1. **Single typed client**:
   - Route all HTTP requests through one shared typed client (e.g., `src/lib/apiClient.ts`) rather than calling `fetch` in screens or components.
   - Enforce request timeouts via `AbortController`, explicit HTTP status checks (`res.ok`), and normalized error objects.
2. **Validate untrusted responses**:
   - Validate and normalize backend payloads at the API boundary (using type guards or `zod` if installed) so malformed or unexpected server fields cannot crash UI components.
3. **Auth expiry, retries, and offline handling**:
   - Handle `401`/expired sessions centrally (single-flight token refresh or clean sign-out + redirect).
   - Retry only idempotent `GET` requests with bounded backoff; never auto-retry non-idempotent mutations (`POST`/`PATCH`/`DELETE`) blindly or on `4xx` errors.
   - Surface offline/timeout conditions explicitly with safe, user-friendly error messages—never raw backend stack traces or SQL/auth details.

## Secret & Authorization Hygiene

- **No secrets in client code or bundles**: never commit API keys, signing secrets, or credentials, and never put private keys in `EXPO_PUBLIC_*` variables (they are readable in the JS bundle).
- **No secrets in logs or `AsyncStorage`**: never log `Authorization` headers, tokens, OTPs, or PII. Store session/refresh tokens in `expo-secure-store` (install via `npx expo install expo-secure-store`; **requires a native rebuild**), never in `AsyncStorage`.
- **Backend authorization is authoritative**: client-side role/subscription checks and hidden UI controls are UX only, never security controls.
