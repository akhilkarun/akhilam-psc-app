# AKHILAM PSC — Bootstrap Mobile Integration Audit

## 1. Existing Project Audit

| Area | Current State | Gaps / Required Changes |
|---|---|---|
| **API Client** | `src/services/apiClient.ts` (`apiRequest` using `fetch` + `AbortController` + `normalizeApiError`). | Needs HTTP status-specific error messages (`401`, `403`, `404`, `422`, `429`, `500`), invalid JSON handling, and query parameter support. |
| **API Base URL** | `src/config/app.config.ts` (`process.env.EXPO_PUBLIC_API_URL ?? ''`). | Add safe local dev default (`http://akhilam-psc.test`) overridable by `EXPO_PUBLIC_API_URL`, plus `installedVersion` and `supportedSchemaVersion`. |
| **Authentication** | Demo-only services (`loginService.ts`, `registerService.ts`, `otpService.ts`, `googleAuthService.ts`). `expo-secure-store` (`~58.0.4`) is installed. | No tokens stored in SQLite/`AsyncStorage`. Wire global feature flags (`google_login`, `password_login`) without inferring user permissions. |
| **SQLite Database** | `expo-sqlite` (`~58.0.19`) is installed in `package.json`, but no SQLite database or initialization module exists yet. | Create `src/db/database.ts` with WAL mode and `src/db/migrations.ts`. |
| **Migrations** | None. | Add `schema_migrations` table and versioned migrations for `app_config`, `sync_metadata`, `bootstrap_metadata`, and reference tables. |
| **sync_metadata Table** | None. | Create `sync_metadata` tracking `states`, `districts`, `qualifications`, `exam_categories`, `examinations`. |
| **App Config Storage** | None (only UI preferences in `AsyncStorage` via Zustand). | Create `app_config` key-value table in SQLite for canonical global bootstrap configuration. |
| **Feature Flags** | None. | Create `src/stores/featureConfigStore.ts` exposing `featureConfig.isEnabled(flag)` defaulting to `false` for missing flags. |
| **Localization** | `src/i18n/index.ts` + `en.json` / `ml.json` + `useAppStore` (`language: 'ml' | 'en'`). | Add `hasExplicitLanguage` flag in `useAppStore` so bootstrap applies `localization.default` only when no explicit user preference exists. |
| **App Version Management** | `package.json` (`1.0.0`) & `app.json` (`1.0.0`). | Add semantic version comparator (`src/utils/semver.ts`) and `ForceUpdateScreen` + `RecommendedUpdateBanner`. |
| **Startup & Splash Flow** | `app/index.tsx` -> `SplashScreen.tsx` -> `AnimatedSplashScreen` -> `/login`. | Run `initializeBootstrap()` at startup, hydrate from SQLite cache immediately, refresh from API, and gate Maintenance / Force Update. |
| **Navigation** | Expo Router (`app/_layout.tsx`, `app/index.tsx`, `app/login.tsx`, etc.). | Keep existing routes intact; render `MaintenanceScreen` / `ForceUpdateScreen` in root or startup flow when active. |
| **Offline Handling** | `StateViews.tsx` exists; no bootstrap offline fallback yet. | Preserve last valid SQLite cache on network failure; show retry UI only when no cache exists and network fails. |
| **Global State** | Zustand (`^5.1.0`) in `src/store/appStore.ts` and `src/store/onboardingStore.ts`. | Add `src/stores/bootstrapStore.ts` and `src/stores/featureConfigStore.ts` using Zustand. |

## 2. Live Laravel Bootstrap Contract (`GET /api/v1/app/bootstrap`)

Verified from live response:
- Envelope: `{ success: boolean, message: string, data: BootstrapData, meta: { request_id: string, schema_version: string } }`.
- `data.app`: `{ platform, version: { latest, minimum_supported, client, outdated, force_update, recommended_update, store_url } }`.
- `data.maintenance`: `{ enabled, message: { en, ml } }`.
- `data.announcements`: `{ en: string | null, ml: string | null }`.
- `data.localization`: `{ default, supported, fallback }`.
- `data.legal`: `{ terms_version, privacy_version }`.
- `data.features`: 21 boolean flags (`google_login`, `password_login`, `ai`, `community`, `daily_quiz`, `offline_sync`, etc.).
- `data.config`: `{ otp_length, otp_resend_seconds, max_target_exams, config_version, cdn_hosts }`.
- `data.exam_domains` & `data.exam_categories`: arrays of domain/category objects.
- `data.reference_data`: `states`, `districts`, `qualifications`, `exam_categories`, `examinations` (`version`, `count`, `updated_at`, `endpoint`).
- `data.content_versions`: `taxonomy`, `syllabus` (`versions_by_exam`), `study_materials`, `current_affairs`.
