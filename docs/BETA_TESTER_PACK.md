# AKHILAM PSC — Beta Tester Pack & Bug Tracker

**Date:** January 2, 2027  
**Target Closed Test Start:** **January 4, 2027** (latest date to finish 14-day requirement before January 26 launch!)

> **CRITICAL — Google Play Closed Testing Rule:**  
> If your Google Play developer account is a **personal account created after November 13, 2023**, production access requires a **closed test with at least 12 testers opted in continuously for 14 days**.  
> **Aim for 15–20 testers** so dropouts never reset the 14-day clock.

## 1. Tester Invite Message (WhatsApp / Email Ready)

> **Subject:** You’re invited: AKHILAM PSC Beta Test (14-day early access)
>
> Hi [Name],
>
> We’re launching **AKHILAM PSC** (Kerala PSC exam prep in Malayalam & English) on January 26, 2027, and we’d love your help testing the app before launch!
>
> **How to join (takes 2 minutes):**
> 1. Click the Google Play closed-test link: `[INSERT PLAY OPT-IN LINK]`
> 2. Tap **Become a tester** → **Install**
> 3. **Important:** Please keep the app installed and opted in for **14 continuous days** (don’t opt out early).
>
> **What to test (10–15 minutes):**
> - Register/sign in & complete onboarding
> - Open a subject, read a study note, and open a PYQ PDF
> - Start a mock exam, answer questions, close the app completely, reopen it (verify timer & answers are preserved!), and submit
> - Check your scorecard & solutions (especially negative marking)
> - Switch between Malayalam & English and Light/Dark mode
> - Try Privacy → Account Deletion modal (use a test account only!)
>
> **Report bugs or feedback here:** `[INSERT GOOGLE FORM / SHEET LINK]`
>
> Thank you for helping make AKHILAM PSC rock-solid for Kerala PSC aspirants!

## 2. Tester Feedback Form Questions

1. Device model & Android version (e.g., Redmi Note 12, Android 14)
2. App version shown on build
3. Did login/registration work smoothly? (Yes / No / Details)
4. Did the mock exam timer & answers survive closing/reopening the app? (Yes / No / Details)
5. Were scores & negative marking accurate? (Yes / No / Details)
6. Did Malayalam text & PDFs render clearly? (Yes / No / Details)
7. Did you experience any crash, freeze, or slow screen? (Steps to reproduce)
8. Overall rating (1–5) & top suggestion before launch

## 3. Beta Bug Tracker Template

| ID | Screen | Steps to Reproduce | Expected | Actual | Severity | Status | Owner |
|---|---|---|---|---|---|---|---|
| BUG-001 | `/profile/privacy` | Tap Request Permanent Account Deletion | Password modal opens and submits deletion | Previously sent empty payload → HTTP 422 | P0 | **FIXED (2027-01-02)** | Engineering |
| BUG-002 | `/G6` (Mock Player) | Close app near timer end, reopen after expiry | Saved answers auto-submitted to results | Previously cleared cache and started new attempt | P1 | **FIXED (2027-01-02)** | Engineering |
| BUG-003 | `/G6` / Quizzes | Submit while network flaps, retry | Same `Idempotency-Key` prevents duplicate | Previously generated new key each retry | P1 | **FIXED (2027-01-02)** | Engineering |
| BUG-004 | Mock Hub | View mock with `marks_per_question != 1` | Shows `-(marks * negative_ratio)` | Previously showed `-negative_ratio` | P1 | **FIXED (2027-01-02)** | Engineering |
| BUG-005 | `/auth/otp` (Prod) | Request OTP in production | SMS delivered to mobile | Backend bound to `LogOtpDispatcher` | P0 | **OPEN (BLOCKED)** | Backend / Owner |

## 4. Building a Fresh Testable Android APK

The existing `android/app/build/outputs/apk/release/app-release.apk` (40.7 MB) was built on **2026-12-23** before today's fixes. Run this in a terminal with network access to generate a fresh staging APK:

```powershell
npm run build:android:staging
```
