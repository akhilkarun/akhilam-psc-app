# React Native API Integration Verification

**Status:** PASS (Static Contract Audit) | WARNING (1 minor token-refresh edge case)

Verified all mobile `/api/v1/...` endpoints in `src/` against Laravel `c:\Users\vvakh\Herd\akhilam-psc-app-admin-panel\routes\api.php`.

## Verified Service Modules
- `authApiService.ts`: `/auth/login`, `/auth/google`, `/auth/guest`, `/auth/register`, `/auth/otp/send`, `/auth/otp/verify`, `/auth/forgot-password`, `/auth/password/reset`, `/auth/logout` — **PASS**
- `mediaApiService.ts`: `/classes`, `/classes-continue-watching`, `/classes/{id}`, `/classes/{id}/progress`, `/classes/{id}/complete`, `/audio-lessons`, `/audio/recently-played`, `/audio/{id}/progress`, `/audiobooks`, `/audiobooks/{id}` — **PASS**
- `communityApiService.ts`: `/community/config`, `/community/hub`, `/community/leaderboard`, `/community/groups`, `/community/threads`, `/community/users/{id}/follow`, `/communities/*`, `/messages/*`, `/posts/*`, `/replies/*`, `/polls/*`, `/quiz-battles/*`, `/reports/*`, `/me/blocked-users`, `/me/community-notification-settings` — **PASS**
- `notificationApiService.ts`: `/user/devices/push-token` (POST/DELETE), `/notifications`, `/notifications/unread-count`, `/notifications/{id}/read`, `/notifications/read-all`, `/notifications/preferences` (GET/PUT) — **PASS**
- `onboardingApiService.ts`: `/me`, `/examinations`, `/me/preferences/exam-domains`, `/me/preferences/main-exam-category`, `/me/exam-targets`, `/me/learning-goals` — **PASS**
- `profileApiService.ts`: `/user/profile`, `/me/learning-goals`, `/user/subscriptions/history`, `/user/data-export`, `/user/account-deletion`, `/user/password`, `/user/profile/avatar`, `/user/devices`, `/user/devices/current` — **PASS**
- `dashboardApiService.ts`: `/dashboard`, `/current-affairs`, `/notifications`, `/notifications/read-all`, `/psc-alerts`, `/psc-alerts/{id}`, `/ai/explain-notification`, `/search` — **PASS**
- `studyMaterialsApiService.ts`: `/study-materials`, `/study-materials/{id}`, `/study-materials/{id}/download`, `/sync/manifest`, `/offline-packages/{id}/download-url`, `/sync/batch` — **PASS**
- Backend cross-fix confirmed earlier: Laravel `MobileVideoClassController.php` now returns `original_name` and `mime` (mapped to `file_name` and `mime_type` expected by `VideoClassDetail['attachments']`).

## Known Warnings
- **WARNING** — `src/services/reverbClient.ts:180`: uses raw `fetch()` for `/api/v1/broadcasting/auth` rather than `apiRequest()`, so expired access tokens are not auto-refreshed on reconnect.
- **NOT TESTED** — Live end-to-end HTTP testing against a running staging/production backend server was not performed in this audit.
