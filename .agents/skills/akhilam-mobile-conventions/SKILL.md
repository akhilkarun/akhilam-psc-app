---
name: akhilam-mobile-conventions
description: >-
  Core architecture and repository conventions for the Akhilam PSC Expo
  (~58.1.1) and React Native (0.88.1) mobile app. Activate when adding screens,
  features, API services, Zustand stores, SQLite repositories, themed UI,
  bilingual (en/ml) copy, or tests in this repository.
---

# Akhilam Mobile Conventions

Repository-specific architecture and engineering rules for `akhilam-app` (Expo `~58.1.1`, React Native `0.88.1`, React `19.3.0`, TypeScript `~6.0.3` strict, Expo Router `~58.0.34`, Zustand `^5.1.0`, `expo-sqlite`, `expo-secure-store`, `expo-notifications`, `expo-video`, `expo-audio`).

## Directory Structure

- `app/`: **Thin Expo Router routes only** (`_layout.tsx`, `index.tsx`, dedicated feature routes like `app/login.tsx`, `app/community/[id]/chat.tsx`, `app/classes/audiobooks/[id].tsx`, `app/pyq/[id].tsx`, `app/study-materials/[id].tsx`). Do not place business logic, API calls, or new screens inside the legacy `app/[screen].tsx` route.
- `src/features/<feature>/`: Domain modules (`auth`, `onboarding`, `dashboard`, `community`, `pyq`, `pdf`, `question-bank`, `practice`, `planner`, `ai-mentor`, `analytics`, `bookmarks`, `profile`, `system`, etc.) containing screens, components, `services/`, validation, and `__tests__/`.
- `src/components/`: Shared UI primitives and chrome (`glass/`, `ui/AppPrimitives.tsx`, `feedback/StateViews.tsx`, `navigation/`, `dashboard/`, `system/`).
- `src/services/`: Cross-cutting infrastructure (`apiClient.ts`, `secureSessionStorage.ts`, `pushNotificationManager.ts`, `reverbClient.ts`, `activityTrackerService.ts`, `referenceSyncManager.ts`).
- `src/api/services/`: Shared API services (e.g., `bootstrapService.ts`).
- `src/db/`: Local SQLite database (`database.ts` using WAL mode + `migrations.ts`, `types.ts`, `repositories/`).
- `src/store/` and `src/stores/`: Zustand stores (note both directories exist: `src/store/` holds legacy `appStore.ts` and `onboardingStore.ts`; `src/stores/` holds newer domain stores like `authStore.ts`, `bootstrapStore.ts`, `notificationStore.ts`, `audioPlayerStore.ts`, `activityStore.ts`, `featureConfigStore.ts`). Place new domain stores in `src/stores/`.
- `src/theme/`: Design system (`tokens.ts`, `themes.ts`, `useAppTheme.ts`), re-exported via `src/theme.ts`.
- `src/i18n/`: Bilingual localization (`en.json`, `ml.json`) and `useTranslation()` hook (`src/i18n/index.ts`).
- `src/config/`: `app.config.ts` (env-driven config, `EXPO_PUBLIC_*`), `navigation.ts`, `routes.ts`.
- `src/hooks/`: Shared hooks (`useActionGuard`, `useGuardedRouter`, `useHardwareBack`, `useReferenceData`).
- `src/utils/`: Focused pure utilities (`actionGuard.ts`, `localization.ts`, `semver.ts`).
- `src/types/`: Shared TypeScript types (`index.ts`, `bootstrap.types.ts`, `dashboard.ts`).

## Key Architectural Rules

### 1. Routing & Lifecycle (`app/_layout.tsx`)
- Root layout hydrates auth session (`useAuthStore.hydrateSession`) and bootstrap config (`useBootstrapStore.initializeBootstrap`), handles maintenance/force-update gates (`MaintenanceScreen`, `ForceUpdateScreen`, `RecommendedUpdateBanner`), and manages authenticated side effects (`activityTracker`, push token registration, unread notification count, and `reverbClient` WebSocket subscriptions).
- Deep link scheme is `akhilampsc` (`app.json` and `appConfig.scheme`). Validate route params from `useLocalSearchParams` and notification payloads before navigating.
- Use `useGuardedRouter` / `useActionGuard` to prevent double-navigation and duplicate taps on critical actions.

### 2. API Client & Security (`src/services/apiClient.ts`)
- Route backend HTTP calls through `apiClient` rather than ad-hoc `fetch` calls.
- Respect `apiClient`'s built-in timeout (`appConfig.requestTimeoutMs`), auth/refresh flow, typed `ApiSuccessEnvelope`/`ApiError` mapping, in-flight deduplication (`dedupe`), and `idempotencyKey` handling for critical mutations (quiz/exam submits, sync batch, reports, community posts/messages, account deletion/export).
- Persist auth tokens and device UUID strictly via `src/services/secureSessionStorage.ts` (`expo-secure-store`), never `AsyncStorage`.
- Read public environment variables via `src/config/app.config.ts` (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_REVERB_*`). Never commit secrets or hardcode tokens.

### 3. State Ownership & Persistence
- **Auth/session**: `useAuthStore` (`src/stores/authStore.ts`) backed by `expo-secure-store`. Clear activity, notification, audio player, and Reverb state on sign-out/guest transition.
- **App preferences**: `useAppStore` (`src/store/appStore.ts`) for non-sensitive settings (`language`, theme mode/id, etc.).
- **Local reference & offline data**: SQLite via `getDatabase()` and `src/db/repositories/`. Add schema changes through `src/db/migrations.ts`—never modify live tables ad hoc.
- Use narrow Zustand selectors (`useAuthStore((s) => s.user?.id ?? null)`) to avoid unnecessary re-renders.

### 4. Theming & UI
- Import theme tokens and `useAppTheme` from `src/theme` (re-exporting `src/theme/tokens.ts`, `src/theme/themes.ts`, `src/theme/useAppTheme.ts`).
- Do not hardcode light-only colors or raw spacing/radii when tokens exist. Support light/dark and multi-theme palettes cleanly.
- Reuse shared primitives from `src/components/glass/`, `src/components/ui/AppPrimitives.tsx`, and `src/components/feedback/StateViews.tsx` (loading, empty, error, offline states).
- Keep user-facing strings localized via `useTranslation()` and update both `src/i18n/locales/en.json` and `src/i18n/locales/ml.json`.

### 5. Native Config & Dependencies
- Check `package.json` and `app.json` before adding dependencies; install Expo packages with `npx expo install <package>`.
- `android/` exists in this repo and dev client is used (`npm start` runs `expo start --dev-client`), so adding or upgrading native modules requires a native rebuild.
- Configure permissions/plugins in `app.json` (`expo-router`, `expo-font`, `expo-sqlite`, `expo-secure-store`, `expo-notifications`, `expo-video`, `expo-audio`).

## Verification

- Typecheck: `npm run typecheck` (`tsc --noEmit`)
- Unit tests: `npm test` (`jest`)
- Combined check: `npm run test:all`
- Note: `tsconfig.json` excludes `__tests__` directories, `jest.setup.ts`, and `jest.config.js`; place tests alongside modules in `__tests__/*.test.ts`.
