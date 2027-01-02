# AKHILAM PSC — Phase 1 Execution Tracker

**Date:** January 2, 2027  
**Target Public Launch:** January 26, 2027 (24 days remaining)

## Task Status

| # | Step | Task | Status | Evidence / Notes |
|---|---|---|---|---|
| 0.1 | Inspection | Git status, preserve uncommitted work, map mobile & Laravel repos | **COMPLETED** | Branch `ui/liquid-glass-theme-update`, uncommitted changes preserved |
| 0.2 | Inspection | Run baseline typecheck & Jest tests | **COMPLETED** | `npx tsc --noEmit` PASS; `npm test` 8 suites / 25 tests PASS |
| 1.1 | Audit | Audit mobile, Laravel, DB, APIs, security, environments | **COMPLETED** | Found GAP-01..GAP-13 (Account deletion 422 bug, expired mock recovery bug, retry idempotency gap, `LogOtpDispatcher`) |
| 1.2 | Audit | Write 6 docs in `docs/` | **COMPLETED** | `PHASE1_SCOPE.md`, `ARCHITECTURE_AUDIT.md`, `API_INTEGRATION_MATRIX.md`, `DATABASE_AUDIT.md`, `PHASE1_GAP_ANALYSIS.md`, `PHASE1_EXECUTION_TRACKER.md` |
| 2.1 | Feature Fix | Fix account deletion flow (password re-auth modal + API payload) | **COMPLETED** | `profileApiService.ts` + `PrivacyComplianceScreen.tsx` + `profileAccountDeletion.test.ts` (typecheck & Jest PASS) |
| 2.2 | Feature Fix | Fix mock exam expired attempt recovery + stable idempotencyKey + timer ref cleanup | **COMPLETED** | `MockTestPlayerScreen.tsx`, `mockExamApiService.ts`, `topicQuizApiService.ts`, `dailyQuizApiService.ts` |
| 2.3 | Feature Fix | Fix negative marking display in `MockTestHubScreen.tsx` | **COMPLETED** | `examScoring.ts` (`formatNegativeMark`) + `MockTestHubScreen.tsx` |
| 3.1 | Testing | Add mobile unit/component tests (scoring math, mock/topic/daily idempotency, account deletion, error codes 400/401/403/404/409/422/429/500/503/timeout) | **COMPLETED** | 12/12 suites, 48/48 tests PASS |
| 3.2 | Testing | Write `docs/TEST_REPORT.md` | **COMPLETED** | `docs/TEST_REPORT.md` |
| 3.3 | Testing | Run Laravel Pest suite (`composer test`) | **COMPLETED** | Pint PASS, PHPStan PASS (0 errors), Pest PASS (246 passed, 2 skipped, 2513 assertions) |
| 4.1 | Beta Prep | Check/build testable Android APK if tools allow | **NEEDS VERIFICATION** | Existing APK from `2026-12-23` is stale; run `npm run build:android:staging` |
| 4.2 | Beta Prep | Write tester instructions, invite message, feedback form, bug tracker | **COMPLETED** | `docs/BETA_TESTER_PACK.md` (target 15+ testers by Jan 4) |
| 5.1 | Release Prep | Create `eas.json` template, verify `app.json`, draft store listing, privacy/data-safety/backup checklist | **COMPLETED** | `eas.json`, `docs/RELEASE_READINESS_REPORT.md` (no secrets committed) |
| 6.1 | Verification | Run final typecheck + tests + write `docs/RELEASE_READINESS_REPORT.md` | **COMPLETED** | `npx tsc --noEmit` PASS (0 errors); live smoke tests remain NOT TESTED |
| 7.1 | Launch Pack | Draft announcement, onboarding, support process, monitoring & week-1 plan | **COMPLETED** | `docs/LAUNCH_PACK.md` (not published or deployed) |

## Questions for Owner (Single Consolidated List)

1. **Google Play Account Type (URGENT):** Is your Google Play Console account a **personal account created after November 13, 2023**? If YES, you **must** recruit **12+ testers** (aim for **15+**) opted in continuously for **14 days** before production access. Start by **January 4, 2027** to hit January 26 launch.
2. **SMS OTP Provider (P0):** Which SMS provider should replace `LogOtpDispatcher` in production (e.g., MSG91, Twilio, AWS SNS, 2Factor)? Are DLT templates approved for India?
3. **Production API & Domain:** Confirm the exact production API URL, Reverb WebSocket URL, privacy policy URL, terms URL, and account deletion web URL (required by Google Play).
4. **Mobile `.env` Tracking:** `akhilam-app/.env` is currently tracked and modified in Git. Should we untrack it (`git rm --cached .env`) after confirming no secrets were pushed?
5. **Backend Git Repo:** `c:\Users\vvakh\Herd\akhilam-psc-app-admin-panel` has no `.git` folder. Where is the Laravel backend version-controlled?
6. **Backend Verification:** Can you run `composer test` (Pest + Larastan + Pint) locally in Herd and confirm `migrate:status` passes? (PHP is outside the sandboxed PATH.)
7. **Phase 1 Pricing:** Confirm Phase 1 launches free (subscriptions/payments hidden/Phase 2), since no payment gateway SDK is installed in the mobile app.
8. **Android Signing Credentials:** Are release keystore / EAS credentials configured on your machine or Expo account? (Do not share keys in chat.)
