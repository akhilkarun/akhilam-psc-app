# AKHILAM PSC — Architecture Audit

**Date:** January 2, 2027  
**Repositories Inspected:**
- Mobile App: `d:\Projects\akhilam-psc-app\akhilam-app` (Expo `~58.1.1`, React Native `0.88.1`, React `19.3.0`, TypeScript `~6.0.3`, Zustand `^5.1.0`, Expo Router `~58.0.34`)
- Backend & Admin: `c:\Users\vvakh\Herd\akhilam-psc-app-admin-panel` (Laravel `^13.17`, PHP `^8.3`, Livewire `^4.4.12`, Flux UI `^2.13.1`, Reverb, Pest `^5.4`, Larastan `^3.9`)

## 1. Mobile App Audit

| Dimension | Status | Findings |
|---|---|---|
| **Navigation** | **GOOD** | Expo Router file-based routes under `app/` (`_layout.tsx`, dynamic `[screen].tsx`, dedicated routes for auth, onboarding, learn, practice, pyq, study-materials, profile, bookmarks, notifications, community). `useHardwareBack` handles Android back button safely inside mock exams. |
| **State Management** | **GOOD** | Clean Zustand stores (`authStore`, `appStore`, `onboardingStore`, `bootstrapStore`, `featureConfigStore`, `notificationStore`, `audioPlayerStore`, `activityStore`). Tokens persisted via `expo-secure-store` (`secureSessionStorage.ts`). |
| **API Client & Token Refresh** | **GOOD** | `src/services/apiClient.ts` implements single-flight token refresh (`inFlightRefresh`), request timeouts (`AbortController`, default 12s), `Idempotency-Key` auto-generation for critical mutations, in-flight GET/mutation deduplication, and structured error normalization (401/403/404/409/422/429/500/503/timeout). **Gap:** `mockExamApiService.submitAttempt` and `topicQuizApiService.submit` do not pass a stable client-generated `idempotencyKey` per attempt, so retries after a timeout generate a fresh key. |
| **Exam Timer & Recovery** | **NEEDS FIX** | `MockTestPlayerScreen.tsx` persists attempt + answers + reviewMarks to `AsyncStorage` and computes remaining time from server `started_at + duration_minutes * 60_000` (survives navigation and app restart via wall-clock deadline + `AppState` sync). **Bugs found:** (1) When reopening the app *after* the timer expires, cached answers are deleted and a brand-new attempt is started instead of auto-submitting the expired attempt. (2) `useEffect` timer re-registers whenever `answers` changes. |
| **Error / Loading / Empty States** | **GOOD** | Shared `LoadingState`, `ErrorState`, `EmptyState` in `src/components/feedback/StateViews.tsx` used across mock tests, catalog, notes, and profile screens. |
| **Offline Support** | **PARTIAL** | PDF caching (`pdfCacheService.ts`), reading state (`pdfReadingStore.ts`), SQLite reference DB (`src/db/`), and `AsyncStorage` mock attempt persistence exist. Full offline exam sync queue UI is partial. |
| **Multilingual (EN/ML)** | **PARTIAL** | `en.json` and `ml.json` have key parity (326/326 per prior report). Some newer feature screens (`MockTestPlayerScreen`, `PrivacyComplianceScreen`, `MockTestHubScreen`) still contain hardcoded English labels instead of `t(...)`. |
| **Theme (Light/Dark + Liquid Glass)** | **GOOD** | Tokenized theme system (`src/theme/tokens.ts`, `src/theme/themes.ts`, `src/theme/useAppTheme.ts`) with Jest tests (`themes.test.ts`). |
| **Security Hygiene** | **HIGH RISK** | `.env` is **tracked and modified in Git** (`.gitignore` only ignores `.env*.local`). Must be untracked before public/shared pushes and checked for secrets. |
| **Realtime (`reverbClient.ts`)** | **LOW/MEDIUM** | `reverbClient.ts` imports `apiRequest` (good — prior report warning about raw `fetch` should be re-verified in lines 121-246). |
| **Performance** | **GOOD** | `MockTestPlayerScreen` uses `useCallback`, refs for submit locking (`submittingRef`), and clean `AppState` listeners. |

## 2. Laravel Backend & Admin Panel Audit

| Dimension | Status | Findings |
|---|---|---|
| **Git / Version Control** | **HIGH RISK** | `c:\Users\vvakh\Herd\akhilam-psc-app-admin-panel` returned `fatal: not a git repository`! Verify whether git lives on a different host/branch before making backend edits or production deploys. |
| **Routes & API Versioning** | **GOOD** | Clean `/api/v1/*` prefix in `routes/api.php` (546 lines), signed routes for private assets/PDFs/audio/exports, optional-auth public discovery, `mobile.auth` JWT group, `mobile.non_guest` sensitive actions group, `mobile.api` assessment group. |
| **Validation** | **GOOD** | Dedicated FormRequests (`RequestAccountDeletionRequest`, `SubmitMockExamAttemptRequest`, `SubmitDailyQuizRequest`, etc.) with strict `rejectUnexpectedKeys`. |
| **Authorization** | **GOOD** | Admin routes protected by `['auth', 'verified', 'admin', 'admin.idle', 'mfa.enrolled']` + Gates/Policies. Mobile mock attempt endpoints verify `$attempt->user_id !== $user->id`. |
| **Transactions & Grading Integrity** | **GOOD** | `MockGradingService::submitAndGrade` uses `DB::transaction()` + `lockForUpdate()`, server-side `answer_key_snapshot`, `hash_equals()` HMAC verification, and idempotent re-submission handling. **Minor nuance:** `refreshRankPositions()` uses strict sequential ranks on exact ties. **Minor gap:** `MobileTopicQuizController::submit()` relies only on HTTP `mobile.idempotent` without an attempt-level duplicate guard. |
| **Rate Limiting** | **GOOD** | `AppServiceProvider::configureRateLimiters()` defines `mobile-guest` (10/hr), `mobile-otp-send` (10/hr), `mobile-otp-verify` (5/10m), `mobile-login` (5/m), `mobile-refresh` (30/m), `mobile-user-write` (30/m), `mobile-search` (30/m). |
| **Production Bindings / Drivers** | **CRITICAL BLOCKER** | `AppServiceProvider.php` line 86 binds `OtpDispatcherInterface` to `LogOtpDispatcher`. Real SMS OTP will **not** be sent in production until a real SMS provider (MSG91 / Twilio / AWS SNS) is bound. `.env.example` defaults to `FILESYSTEM_DISK=local`, `QUEUE_CONNECTION=database`, `CACHE_STORE=database`, `MAIL_MAILER=log`, `BROADCAST_CONNECTION=log`. |
| **Logging & Observability** | **PARTIAL** | Laravel logging + `AuditLog` model + `admin_login_events` exist. Production error tracking (Sentry/Bugsnag/Flare) and uptime monitoring not yet configured. |
| **CI/CD & Test Execution** | **BLOCKED IN SANDBOX** | Backend has `composer test` (Pest 5 + Larastan L7 + Pint), Playwright admin E2E, and Newman API scripts. `php` and `composer` are outside the sandboxed PATH (`c:\Users\vvakh\.config\herd` denied in sandbox). |

## 3. Baseline Verification Status (Run Today)

| Check | Command | Result |
|---|---|---|
| Mobile TypeScript | `npx tsc --noEmit` | **PASS** (0 errors) |
| Mobile Unit Tests | `npm test -- --passWithNoTests` | **PASS** (8 suites, 25 tests passed in 2.8s) |
| Backend Pest / PHPStan / Pint | `composer test` | **BLOCKED** (`php`/`composer` not accessible in sandbox) |
| Existing Android Staging APK | `android/app/build/outputs/apk/release/app-release.apk` | **EXISTS** (40.7 MB, built 2026-12-23; stale vs uncommitted changes) |
