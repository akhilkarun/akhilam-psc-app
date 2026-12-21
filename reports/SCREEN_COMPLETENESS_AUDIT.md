# Screen Completeness Audit

- Total React Native screen/route files audited: **147**
- Core modules verified: Auth, Onboarding, Dashboard, Exams & Catalog, Study Materials, Classes & Video Player, Audio Lessons, Audio Books, PYQ & Question Bank, Mock Exams, Daily Quiz, Topic Quizzes, Community (Groups, Chat, Posts, Polls, Quiz Battles, Moderation), Bookmarks/Notes/Mistakes, Notifications, Profile & Compliance.
- Screens requiring API wiring completion:
  - `EditProfileScreen.tsx` (avatar upload)
  - `ProfileSettingsScreen.tsx` / `HelpAndAccountScreen.tsx` (change password, connected devices)
  - `RecoveryAndSuccessScreen.tsx` (complete password reset `POST /api/v1/auth/password/reset`)
  - `OfflineDownloadsScreen.tsx` (offline package download URLs & `POST /api/v1/sync/batch`)
  - `MockTestHubScreen` / detail (`GET /api/v1/mock-exams/{mock:uuid}`)
  - `CurrentAffairs` detail/list (`GET /api/v1/current-affairs`)
  - `StudyNotesLibraryScreen.tsx` (use `mediaApiService` instead of `audiobookApiService`)
