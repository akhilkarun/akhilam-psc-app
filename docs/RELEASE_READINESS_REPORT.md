# AKHILAM PSC — Release Readiness Report

**Date:** January 2, 2027  
**Target Public Launch:** January 26, 2027  
**App ID / Package:** `com.akhilam.psc` (`app.json`) | **Version:** `1.0.0` | **Scheme:** `akhilampsc://`

## 1. Release Readiness Matrix

| Area | Item | Status | Notes / Action Required |
|---|---|---|---|
| **Mobile Config** | App ID (`com.akhilam.psc`), version (`1.0.0`), portrait, scheme `akhilampsc` | **PASS** | Verified in `app.json` |
| **Mobile Config** | Icons, adaptive icon, favicon, splash plugins configured | **PASS** | Configured in `app.json` |
| **Mobile Build** | `eas.json` build profiles (`development`, `preview`, `production`) | **PASS** | Created today (no secrets) |
| **Mobile Build** | Signed Android App Bundle (`.aab`) | **BLOCKED** | Release keystore / EAS signing credentials not configured here |
| **Mobile Build** | Fresh Staging APK (`app-release.apk`) | **NOT TESTED** | Existing APK is from `2026-12-23` (stale); run `npm run build:android:staging` |
| **Mobile Quality** | TypeScript strict check (`tsc --noEmit`) | **PASS** | Checked after all edits |
| **Mobile Quality** | Jest test suite (12 suites, 48 tests) | **PASS** | Covers scoring, negative marking, idempotency, deletion, HTTP/timeout errors |
| **Mobile Security** | `.env` tracked/modified in Git | **FAIL** | Do not commit `.env`; untrack after confirming no secrets leaked |
| **Backend Auth** | Production SMS OTP provider (`OtpDispatcherInterface`) | **BLOCKED** | Currently bound to `LogOtpDispatcher` in `AppServiceProvider.php` |
| **Backend Tests** | Pest 5 / Larastan L7 / Pint (`composer test`) | **PASS** | Pint PASS, PHPStan PASS (0 errors), Pest 246 passed / 2 skipped / 2513 assertions |
| **Backend Config** | Prod `.env` (`APP_ENV=production`, `APP_DEBUG=false`, MySQL, Redis queue/cache, S3 disk, real SMTP/SMS) | **NOT TESTED** | Verify on production server (`.env.example` defaults to local/log/sqlite) |
| **Backend Ops** | Daily automated DB backup + tested restore drill | **NOT TESTED** | Required before launch |
| **Backend Git** | Version control for `akhilam-psc-app-admin-panel` | **FAIL** | No `.git` folder detected locally |
| **Compliance** | In-app account deletion UI + API contract | **PASS (CODE)** | Fixed password re-auth modal; needs live device test |
| **Compliance** | Public Privacy Policy URL, Terms URL, Web Account Deletion URL | **BLOCKED** | URLs must be hosted and entered in Google Play Console |
| **Play Store** | 12-tester / 14-day closed test (if personal account after Nov 13, 2023) | **BLOCKED** | Owner must confirm account type and start test by **Jan 4, 2027** |
| **Smoke Tests** | Local / staging smoke test | **NOT TESTED** | Requires live backend + device/emulator |

## 2. Draft Google Play Store Listing

- **Title:** AKHILAM PSC – Kerala PSC Prep
- **Short Description (≤80 chars):** Bilingual Kerala PSC mock tests, PYQ papers, daily quizzes & study notes.
- **Full Description:**  
  Prepare smarter for Kerala PSC exams (LDC, LGS, Degree Level, Plus Two, SI, Secretariat Assistant & more) with **AKHILAM PSC** in **Malayalam and English**.  
  - **Mock Exams & Daily Quiz:** Exam-accurate timer that survives restarts, negative marking, instant scorecards, rank/percentile, and detailed solutions.  
  - **Previous-Year Papers (PYQ):** Browse official question papers and answer keys in-app.  
  - **Structured Study Notes & Audio:** Syllabus-aligned notes, bookmarks, mistake pool, and revision audio lessons.  
  - **PSC Alerts & Current Affairs:** Timely exam updates and daily affairs in one place.
- **Data Safety Summary (Draft):**  
  - Collected: Name, email/phone (account auth), exam preferences, quiz/mock attempt history, crash/diagnostic info (if enabled).  
  - Encrypted in transit: Yes (HTTPS/WSS in production).  
  - Account deletion available: Yes (in-app Privacy settings + web URL required).  
  - Shared with third parties for advertising: No.
- **Category:** Education | **Content Rating:** Everyone

## 3. Production Backup & Restore Procedure (Checklist)

1. Automated daily `mysqldump --single-transaction` (encrypted, off-server S3/R2 storage, 30-day retention).
2. Daily backup of uploaded user/content media (`storage/app` or S3 versioning).
3. Restore drill: spin up scratch DB, restore latest dump, run `php artisan migrate:status` and spot-check `mock_exam_results` & `users` row counts.
