# AKHILAM PSC — API Integration Matrix (Phase 1 Mandatory Flows)

**Date:** January 2, 2027  
**Base URL:** `appConfig.apiBaseUrl` (`EXPO_PUBLIC_API_URL`, fallback `http://10.0.2.2:8000`; staging build script uses `https://staging.akvika.com`)

| Flow | Mobile Service / Method | HTTP Method & Route | Backend Controller | Middleware | Status | Notes / Bugs |
|---|---|---|---|---|---|---|
| Bootstrap | `bootstrapService` | `GET /api/v1/app/bootstrap` | `BootstrapController` | — | **VERIFIED (STATIC)** | Schema v1 check in `apiClient` |
| Guest Login | `authApiService` | `POST /api/v1/auth/guest` | `MobileAuthController@guest` | `throttle:mobile-guest` | **VERIFIED (STATIC)** | — |
| OTP Send / Verify | `otpService` | `POST /api/v1/auth/otp/send`, `/verify` | `MobileAuthController@sendOtp`, `verifyOtp` | `throttle:mobile-otp-*` | **BLOCKED (PROD)** | Bound to `LogOtpDispatcher` in `AppServiceProvider.php` |
| Login / Register / Google | `loginService`, `registerService`, `googleAuthService` | `POST /api/v1/auth/login`, `/register`, `/google` | `MobileAuthController` | `throttle:mobile-login` | **VERIFIED (STATIC)** | — |
| Token Refresh | `apiClient.ts` (`tryRefreshSession`) | `POST /api/v1/auth/token/refresh` | `MobileAuthController@refresh` | `throttle:mobile-refresh` | **VERIFIED (STATIC)** | Single-flight refresh lock |
| Password Reset | `forgotPasswordService` | `POST /api/v1/auth/forgot-password`, `/password/reset` | `MobileAuthController` | `throttle:mobile-otp-verify` | **VERIFIED (STATIC)** | — |
| Logout | `authApiService` | `POST /api/v1/auth/logout` | `MobileAuthController@logout` | `mobile.auth` | **VERIFIED (STATIC)** | — |
| Profile Read / Update | `profileApiService` | `GET/PATCH /api/v1/user/profile` | `MobileProfileController` | `mobile.auth` | **VERIFIED (STATIC)** | — |
| Data Export | `profileApiService.requestDataExport` | `POST/GET /api/v1/user/data-export` | `MobileAccountComplianceController` | `mobile.auth`, `mobile.non_guest`, `mobile.idempotent` | **VERIFIED (STATIC)** | 1 export / 24h limit; signed download |
| **Account Deletion** | `profileApiService.requestAccountDeletion` | `POST /api/v1/user/account-deletion` | `MobileAccountComplianceController@requestDeletion` | `mobile.auth`, `mobile.non_guest`, `mobile.idempotent` | **BROKEN (FIXING)** | **P0/P1 BUG:** Backend requires `password` or `otp_ref`+`otp`; mobile sends only `{ reason }`, causing HTTP 422! |
| Cancel Deletion | — | `DELETE /api/v1/user/account-deletion` | `MobileAccountComplianceController@cancelDeletion` | `mobile.auth` | **MISSING ON MOBILE** | Backend supports grace-period cancellation; add later if needed |
| Mock Exam List / Detail | `mockExamApiService.fetchMockExams`, `fetchMockExamDetail` | `GET /api/v1/mock-exams`, `/{mock}` | `MobileMockExamController@index`, `show` | `mobile.api:optional` | **VERIFIED (STATIC)** | Checks `FeatureAccessResolver` |
| Mock Exam Start | `mockExamApiService.startAttempt` | `POST /api/v1/mock-exams/{mock}/start` | `MobileMockExamController@start` | `mobile.api`, `mobile.idempotent` | **VERIFIED (STATIC)** | Omits `correct_key` & explanations; returns `hmac_signature` |
| Mock Exam Submit | `mockExamApiService.submitAttempt` | `POST /api/v1/mock-exam-attempts/{attempt}/submit` | `MobileMockExamController@submit` | `mobile.api`, `mobile.idempotent` | **ENHANCING** | Add stable `idempotencyKey: mock-submit-{attemptId}` for safe network retries |
| Mock Exam Result | `mockExamApiService.fetchResult` | `GET /api/v1/mock-exam-attempts/{attempt}/result` | `MobileMockExamController@result` | `mobile.api` | **VERIFIED (STATIC)** | Owner check + 409 if not evaluated |
| Mock Exam Solutions | `mockExamApiService.fetchSolutions` | `GET /api/v1/mock-exam-attempts/{attempt}/solutions` | `MobileMockExamController@solutions` | `mobile.api` | **VERIFIED (STATIC)** | Unlocks strictly after evaluation |
| Mock Exam History | `mockExamApiService.fetchHistory` | `GET /api/v1/mock-exam-attempts` | `MobileMockExamController@attempts` | `mobile.api` | **VERIFIED (STATIC)** | Paginated |
| Daily Quiz | `dailyQuizApiService` | `GET /daily-quiz/today`, `POST /{id}/submit`, `GET /{id}/leaderboard` | `MobileDailyQuizController` | `mobile.api` | **VERIFIED (STATIC)** | IST date boundary; `UniqueConstraintViolationException` prevents duplicates (409) |
| Topic Quiz | `topicQuizApiService` | `POST /topic-quizzes/generate`, `POST /{id}/submit` | `MobileTopicQuizController` | `mobile.api`, `mobile.idempotent` | **ENHANCING** | Add stable `idempotencyKey` on mobile submit; note backend lacks attempt-level duplicate guard |
| Bookmarks & Notes | `workspaceApiService` | `GET/PUT/DELETE /user/bookmarks`, `/user/notes`, `GET /user/mistake-pool` | `MobileUserWorkspaceController` | `mobile.api` | **VERIFIED (STATIC)** | — |
| PYQ Papers & Reports | `studyMaterialsApiService` | `GET /pyq/papers`, `/{paper}`, signed PDFs, `POST /questions/{q}/reports` | `MobilePyqController` | `mobile.api:optional` / `mobile.api` | **VERIFIED (STATIC)** | Signed PDF URLs |
| Study Materials & Audio | `studyMaterialsApiService`, `mediaApiService` | `GET /study-materials`, `/audiobooks`, `/audio-lessons` | `MobileStudyMaterialController`, `MobileAudioController` | `mobile.api:optional` / `signed` | **VERIFIED (STATIC)** | Rich content blocks supported |
| Alerts & Notifications | `notificationApiService` | `GET /psc-alerts`, `/current-affairs`, `/notifications*` | `MobileContentFeedController`, `MobileNotificationController` | `mobile.api` | **VERIFIED (STATIC)** | — |

> Detailed 22KB screen-by-screen mapping already exists in `reports/API_TO_SCREEN_MAPPING.md` and `reports/SCREEN_TO_API_MAPPING.md`.
