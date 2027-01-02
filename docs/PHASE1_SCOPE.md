# AKHILAM PSC — Phase 1 Launch Scope

**Date:** January 2, 2027  
**Target Public Launch:** January 26, 2027  
**Approval Rule Applied:** Mandatory = anything a student needs to register, study, practise, take a mock exam and see correct results, plus the admin tools that supply that content. Everything else is non-blocking, Phase 2, or hidden.

## 1. Mandatory Phase 1 Scope (Launch-Critical)

| Area | Feature | Mobile Screen(s) / Route(s) | Backend / Admin Support | Decision |
|---|---|---|---|---|
| **Auth & Onboarding** | Registration, login, OTP verify, forgot/reset password, token refresh, guest mode, logout | `/login`, `/register`, `/auth/otp`, `/forgot-password`, `/reset-password`, `/onboarding/*` | `MobileAuthController`, `mobile_sessions`, `mobile_refresh_tokens` | **MANDATORY** (SMS provider binding required for prod OTP) |
| **Account & Compliance** | Profile edit, language/theme preferences, data export, **account deletion** (DPDP Act 2023 + Google Play policy) | `/profile/edit`, `/profile/preferences`, `/profile/privacy`, `/profile/appearance` | `MobileProfileController`, `MobileAccountComplianceController` | **MANDATORY** (Bug found: mobile deletion omits password/OTP) |
| **Catalog & Syllabus** | Exam domains, categories, exams, syllabus roadmap, subjects, chapters, topics | `/learn`, `/subjects`, `/subjects/[id]`, `/exams/[id]`, `/topics/[id]` | `MobileCatalogController`, `MobileMultiExamController`, Admin Catalog Livewire | **MANDATORY** |
| **Question Bank & Practice** | Topic questions, options, explanations, bookmarks, mistake pool, question reporting, filters, PYQ papers & PDF viewer | `/practice`, `/topic-quiz`, `/bookmarks`, `/bookmarks/mistakes`, `/pyq/[id]`, `/pdf-viewer` | `MobileCatalogController`, `MobilePyqController`, `MobileTopicQuizController`, `MobileUserWorkspaceController`, Admin QuestionBank Livewire | **MANDATORY** |
| **Mock Exams & Daily Quiz** | Instructions, server-verified timer, survival across navigation & app restart, question palette, mark for review, submission, negative marking, results, solutions, history | `/G6` (player), `/G14` (results), `/G23` (history), `/daily-quiz`, `/daily-quiz/leaderboard` | `MobileMockExamController`, `MockGradingService`, `MobileDailyQuizController`, Admin Mocks/DailyQuiz Livewire | **MANDATORY** |
| **Study Materials & Media** | Bilingual study notes (rich blocks), PDF download/viewer, audio lessons, audiobooks | `/study-materials/[id]`, `/classes/audio`, `/classes/audiobooks`, `/classes/audiobooks/[id]` | `MobileStudyMaterialController`, `MobileAudioController`, Admin Materials/Audio Livewire | **MANDATORY** |
| **Alerts & Notifications** | PSC alerts, current affairs, notification center, preferences, push registration | `/current-affairs`, `/notifications`, `/profile/notifications` | `MobileContentFeedController`, `MobileNotificationController`, `ExpoPushProvider` | **MANDATORY** (core alerts/push) |
| **Admin Publishing** | Admin login, RBAC, MFA, exam taxonomy, question studio/review, PYQ upload, mock exam builder, daily quiz calendar, study material editor | Laravel Admin (`/admin/*`) | Livewire 4 + Flux UI + MySQL/SQLite + Pest | **MANDATORY** |

## 2. Non-Blocking / Phase 2 / Feature-Flagged

| Feature | Current State | Launch Decision |
|---|---|---|
| **Community Groups, Chat, Polls, Quiz Battles** | Built on mobile + backend (`reverbClient`, WebSockets) | **NON-BLOCKING / FEATURE-FLAGGED** (Can ship behind feature flags if moderation readiness is incomplete) |
| **AI Mentor / AI Alert Assistant** | Screens exist (`/psc-alerts/[id]/ai-assistant`, `AiMentorHubScreen`) | **NON-BLOCKING / PHASE 2** (Verify rate limits & API keys before enabling) |
| **Subscriptions & Payments** | DB tables exist (`subscription_plans`, `payment_transactions`), history endpoint read-only; no live payment gateway checkout | **PHASE 2 / HIDDEN** (Launch Phase 1 free or invite-only; no billing SDK in mobile `package.json`) |
| **Video Classes** | Built (`expo-video`, `MobileVideoClassController`) | **NON-BLOCKING** (Depends on production media/CDN storage & bandwidth) |
| **Offline Sync Packages** | Backend routes & mobile repository exist | **NON-BLOCKING** (Basic attempt persistence & PDF caching are mandatory; full offline sync packages can follow) |
| **Exam Comparison / Advanced Analytics** | Screens exist (`/exams/compare`, `PerformanceAnalyticsScreen`) | **NON-BLOCKING** |

## 3. Approval Log

- Scope classified automatically per launch rules (no blocking questions for scope itself).
- **Play Store Closed Test Notice (CRITICAL):** If the Google Play developer account is a personal account created after **November 13, 2023**, Google requires a **closed test with at least 12 testers opted in continuously for 14 days** before production access. Since today is **January 2, 2027** and launch is **January 26, 2027** (24 days remaining), **recruit 15+ testers and start the closed test by January 4, 2027 at the latest** to allow 14 days + Play review buffer.
