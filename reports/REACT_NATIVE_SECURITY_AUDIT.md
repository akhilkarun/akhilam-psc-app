# React Native Security Audit

**Status:** PASS / FIXED | WARNING (review `.env` before commit)

## Fixes Applied
- **FIXED** — `app/_layout.tsx`: stops active audio playback (`useAudioPlayerStore.getState().stop()`) when session clears/logs out.
- **FIXED** — `src/stores/authStore.ts`: calls `useOnboardingStore.getState().resetOnboarding()` inside `clearSession()` so persisted AsyncStorage onboarding data never leaks across accounts on logout/401 expiry.
- **FIXED** — `src/services/reverbClient.ts`: switched `/api/v1/broadcasting/auth` from raw `fetch()` to centralized `apiRequest()` (enables automatic JWT refresh, timeout, and consistent headers) and added a `connectionEpoch` + subscription guard so stale in-flight auth responses cannot subscribe to a previous user's private channel.
- **PASS** — `.env`: inspected diff — contains only public `EXPO_PUBLIC_API_URL=https://staging.akvika.com` (HTTPS, no secrets/keys).
- **PASS** — `src/services/pushNotificationManager.ts`: `resolveNotificationHref()` allowlists internal app routes and safely defaults unknown deep links to `/notifications`.
- **PASS** — `src/config/app.config.ts`: uses `wss` automatically when `EXPO_PUBLIC_API_URL` starts with `https`.
- **PASS** — No `console.log(` calls exposing tokens, credentials, or PII were found in `src/` or `app/`.
- **PASS** — `src/features/media/VideoPlayerScreen.tsx`: `Linking.openURL(att.url)` errors are caught safely with user alert.
