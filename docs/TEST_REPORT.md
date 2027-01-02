# AKHILAM PSC — Test Report

**Date:** January 2, 2027

## 1. Automated Verification Summary

| Suite | Command | Result | Details |
|---|---|---|---|
| **Mobile TypeScript** | `npx tsc --noEmit` | **PASS** | 0 errors (strict mode enabled) |
| **Mobile Jest Suite** | `npm test -- --passWithNoTests` | **PASS** | **12 passed, 12 total — 48 tests passed, 48 total** (4.16s) |
| **Laravel Pest / Larastan / Pint** | `composer test` | **PASS** | Pint PASS, PHPStan PASS (0 errors), **246 passed, 2 skipped, 2513 assertions** (62.5s) |
| **Newman API Collection** | `npm run test:api` | **NOT TESTED** | Requires live local Laravel server (`http://127.0.0.1:8000`) |
| **Playwright Admin E2E** | `npm run test:admin` | **NOT TESTED** | Requires live local Laravel server |
| **Maestro Mobile E2E** | `npm run test:e2e` | **NOT TESTED** | Requires running emulator/device with app build |

## 2. Mobile Test Coverage Added Today (4 New Suites, 23 New Tests)

1. **`src/features/mock-tests/__tests__/examScoring.test.ts`** — Independent Kerala PSC scoring & negative marking verification:
   - Zero answers (all skipped) → `netScore = 0`, `accuracyPct = 0`
   - All correct (case-insensitive / trimmed keys) → full marks, `100%` accuracy
   - All wrong with `1/3` negative marking → exact negative `netScore` (`-0.9999`)
   - Partial answers with `0.3333` ratio and custom 2-mark / `0.25` ratio
   - `formatNegativeMark()` display helper (`0`, `-0.33`, `-0.5`, `-0.67`)
2. **`src/features/mock-tests/__tests__/assessmentIdempotency.test.ts`** — Duplicate submission safety:
   - `mockExamApiService.submitAttempt` sends stable `idempotencyKey: mock-submit-{attemptId}` on duplicate retries
   - `topicQuizApiService.submit` sends stable `idempotencyKey: topic-submit-{quizId}`
   - `dailyQuizApiService.submit` sends stable `idempotencyKey: daily-submit-{dailyQuizId}`
3. **`src/features/profile/__tests__/profileAccountDeletion.test.ts`** — DPDP account deletion contract:
   - Sends `{ reason, password }` + `idempotencyKey` matching Laravel `RequestAccountDeletionRequest`
   - Supports `{ reason, otp_ref, otp }` re-authentication payload
4. **`src/services/__tests__/apiClientErrors.test.ts`** — Error handling matrix:
   - HTTP `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`, `503`
   - `AbortError` timeout → HTTP `408` `REQUEST_TIMEOUT`
   - Network failure → status `0` `NETWORK_ERROR`
   - HTTP `422` server validation `fieldErrors` + `requestId` preserved
   - HTTP `500` non-JSON body handled without crashing

## 3. Pre-Existing Passing Suites (8 Suites, 25 Tests)

- `actionGuard.test.ts`
- `themes.test.ts`
- `pdfReadingStore.test.ts`
- `pdfViewerNavigation.test.ts`
- `activityTrackerService.test.ts`
- `personalNoteValidation.test.ts`
- `catalogApiService.test.ts`
- `audioPlayerStore.test.ts`

## 4. Recommended Manual / Backend Tests Before January 26 Launch

- Run `composer test` inside Herd terminal (`c:\Users\vvakh\Herd\akhilam-psc-app-admin-panel`).
- Run `npm run test:api` and `npm run test:admin` against running local/staging server.
- Perform physical Android device test of: registration, OTP login, mock exam timer surviving app kill & restart, auto-submit on expiry after restart, negative-marking scorecard verification, PDF viewer, Malayalam toggle, and account deletion with password confirmation.
