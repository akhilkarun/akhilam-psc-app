# Backend API to React Native Screen Mapping

| Backend API | Method | RN Service(s) | Status |
|---|---|---|---|
| `/api/v1/ai/explain-notification` | `POST` | `src/features/dashboard/services/dashboardApiService.ts` | Integrated |
| `/api/v1/app/bootstrap` | `GET` | `src/api/services/bootstrapService.ts` | Integrated |
| `/api/v1/audio-lessons` | `GET` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/audio/recently-played` | `GET` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/audio/{track:uuid}/progress` | `POST` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/audiobooks` | `GET` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/audiobooks/{audiobook:uuid}` | `GET` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/auth/forgot-password` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/google` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/guest` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/login` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/logout` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/otp/send` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/otp/verify` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/password/reset` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/register` | `POST` | `src/features/auth/services/authApiService.ts` | Integrated |
| `/api/v1/auth/token/refresh` | `POST` | `src/services/apiClient.ts` | Integrated |
| `/api/v1/broadcasting/auth` | `POST` | `src/services/reverbClient.ts` | Integrated |
| `/api/v1/classes` | `GET` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/classes-continue-watching` | `GET` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/classes/{video:uuid}` | `GET` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/classes/{video:uuid}/complete` | `POST` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/classes/{video:uuid}/progress` | `POST` | `src/features/media/services/mediaApiService.ts` | Integrated |
| `/api/v1/communities` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/chats` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/discover` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/join-by-invite` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/mine` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}` | `PATCH` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}` | `DELETE` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/battles` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/battles` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/block-user` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/block-user/{userUuid}` | `DELETE` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/invite` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/invite/regenerate` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/join` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/join-requests` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/leave` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/media` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/members` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/members/{userUuid}` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/members/{userUuid}/role` | `PATCH` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/messages` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/messages` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/messages/search` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/notification-settings` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/notification-settings` | `PUT` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/polls` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/polls` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/posts` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/posts` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/read` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/communities/{community:uuid}/reports` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/config` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/groups` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/hub` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/leaderboard` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/threads` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/threads` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/threads/{thread:uuid}` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/threads/{thread:uuid}` | `PATCH` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/threads/{thread:uuid}` | `DELETE` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/community/users/{targetUser:uuid}/follow` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/current-affairs` | `GET` | `src/features/dashboard/services/dashboardApiService.ts` | Integrated |
| `/api/v1/daily-quiz/today` | `GET` | `src/features/mock-tests/services/dailyQuizApiService.ts` | Integrated |
| `/api/v1/daily-quiz/{dailyQuiz:uuid}/leaderboard` | `GET` | `src/features/mock-tests/services/dailyQuizApiService.ts` | Integrated |
| `/api/v1/daily-quiz/{dailyQuiz:uuid}/submit` | `POST` | `src/features/mock-tests/services/dailyQuizApiService.ts` | Integrated |
| `/api/v1/dashboard` | `GET` | `src/features/dashboard/services/dashboardApiService.ts` | Integrated |
| `/api/v1/exam-categories` | `GET` | `src/hooks/useReferenceData.ts` | Integrated |
| `/api/v1/examinations` | `GET` | `src/features/onboarding/services/onboardingApiService.ts, src/hooks/useReferenceData.ts` | Integrated |
| `/api/v1/examinations/{exam:uuid}` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/examinations/{exam:uuid}/questions` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/examinations/{exam:uuid}/syllabus` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/locations/districts` | `GET` | `src/hooks/useReferenceData.ts` | Integrated |
| `/api/v1/locations/states` | `GET` | `src/hooks/useReferenceData.ts` | Integrated |
| `/api/v1/me` | `GET` | `src/features/onboarding/services/onboardingApiService.ts` | Integrated |
| `/api/v1/me/blocked-users` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/me/community-notification-settings` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/me/community-notification-settings` | `PUT` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/me/exam-targets` | `GET` | `src/features/onboarding/services/onboardingApiService.ts` | Integrated |
| `/api/v1/me/exam-targets` | `PUT` | `src/features/onboarding/services/onboardingApiService.ts` | Integrated |
| `/api/v1/me/learning-goals` | `PUT` | `src/features/onboarding/services/onboardingApiService.ts, src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/me/preferences/exam-domains` | `PUT` | `src/features/onboarding/services/onboardingApiService.ts` | Integrated |
| `/api/v1/me/preferences/main-exam-category` | `PUT` | `src/features/onboarding/services/onboardingApiService.ts` | Integrated |
| `/api/v1/messages/{message:uuid}` | `PATCH` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/messages/{message:uuid}` | `DELETE` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/messages/{message:uuid}/pin` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/messages/{message:uuid}/pin` | `DELETE` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/messages/{message:uuid}/reactions` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/messages/{message:uuid}/reactions/{emoji}` | `DELETE` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/meta/qualifications` | `GET` | `src/hooks/useReferenceData.ts` | Integrated |
| `/api/v1/mock-exam-attempts` | `GET` | `src/features/mock-tests/services/mockExamApiService.ts` | Integrated |
| `/api/v1/mock-exam-attempts/{attempt:uuid}/result` | `GET` | `src/features/mock-tests/services/mockExamApiService.ts` | Integrated |
| `/api/v1/mock-exam-attempts/{attempt:uuid}/solutions` | `GET` | `src/features/mock-tests/services/mockExamApiService.ts` | Integrated |
| `/api/v1/mock-exam-attempts/{attempt:uuid}/submit` | `POST` | `src/features/mock-tests/services/mockExamApiService.ts` | Integrated |
| `/api/v1/mock-exams` | `GET` | `src/features/mock-tests/services/mockExamApiService.ts` | Integrated |
| `/api/v1/mock-exams/{mock:uuid}` | `GET` | `src/features/mock-tests/services/mockExamApiService.ts` | Integrated |
| `/api/v1/mock-exams/{mock:uuid}/start` | `POST` | `src/features/mock-tests/services/mockExamApiService.ts` | Integrated |
| `/api/v1/notifications` | `GET` | `src/features/dashboard/services/dashboardApiService.ts, src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/notifications/preferences` | `GET` | `src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/notifications/preferences` | `PUT` | `src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/notifications/read-all` | `POST` | `src/features/dashboard/services/dashboardApiService.ts, src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/notifications/unread-count` | `GET` | `src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/notifications/{notificationId}/read` | `POST` | `src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/offline-packages/{package:uuid}/download-url` | `POST` | `src/features/pyq/services/studyMaterialsApiService.ts` | Integrated |
| `/api/v1/polls/{poll:uuid}/close` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/polls/{poll:uuid}/vote` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/posts/{thread:uuid}/like` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/posts/{thread:uuid}/replies` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/posts/{thread:uuid}/replies` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/psc-alerts` | `GET` | `src/features/dashboard/services/dashboardApiService.ts` | Integrated |
| `/api/v1/psc-alerts/{alert:uuid}` | `GET` | `src/features/dashboard/services/dashboardApiService.ts` | Integrated |
| `/api/v1/pyq/papers` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/pyq/papers/{paper:uuid}` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/questions/{question:uuid}/reports` | `POST` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/quiz-battles` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/quiz-battles/matchmake` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/quiz-battles/{battle:uuid}/answer` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/quiz-battles/{battle:uuid}/complete` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/quiz-battles/{battle:uuid}/join` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/quiz-battles/{battle:uuid}/leaderboard` | `GET` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/quiz-battles/{battle:uuid}/start` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/replies/{reply:uuid}` | `PATCH` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/replies/{reply:uuid}` | `DELETE` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/replies/{reply:uuid}/accept` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/replies/{reply:uuid}/upvote` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/replies/{reply:uuid}/verify` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/reports` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/reports/{report:uuid}/resolve` | `POST` | `src/features/community/services/communityApiService.ts` | Integrated |
| `/api/v1/search` | `GET` | `src/features/dashboard/services/dashboardApiService.ts` | Integrated |
| `/api/v1/study-materials` | `GET` | `src/features/pyq/services/studyMaterialsApiService.ts` | Integrated |
| `/api/v1/study-materials/{material:uuid}` | `GET` | `src/features/pyq/services/studyMaterialsApiService.ts` | Integrated |
| `/api/v1/study-materials/{material:uuid}/download` | `GET` | `src/features/pyq/services/studyMaterialsApiService.ts` | Integrated |
| `/api/v1/subjects` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/sync/batch` | `POST` | `src/features/pyq/services/studyMaterialsApiService.ts` | Integrated |
| `/api/v1/sync/manifest` | `GET` | `src/features/pyq/services/studyMaterialsApiService.ts` | Integrated |
| `/api/v1/topic-quizzes/generate` | `POST` | `src/features/mock-tests/services/topicQuizApiService.ts` | Integrated |
| `/api/v1/topic-quizzes/{topicQuiz:uuid}/submit` | `POST` | `src/features/mock-tests/services/topicQuizApiService.ts` | Integrated |
| `/api/v1/topics/{topic:uuid}` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/topics/{topic:uuid}/questions` | `GET` | `src/features/exams/services/catalogApiService.ts` | Integrated |
| `/api/v1/user/account-deletion` | `DELETE` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/account-deletion` | `POST` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/bookmarks` | `GET` | `src/features/community/services/communityApiService.ts, src/features/notes/services/workspaceApiService.ts` | Integrated |
| `/api/v1/user/bookmarks` | `PUT` | `src/features/community/services/communityApiService.ts, src/features/notes/services/workspaceApiService.ts` | Integrated |
| `/api/v1/user/bookmarks/{bookmarkUuid}` | `DELETE` | `src/features/community/services/communityApiService.ts, src/features/notes/services/workspaceApiService.ts` | Integrated |
| `/api/v1/user/data-export` | `POST` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/data-export` | `GET` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/devices` | `GET` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/devices/current` | `PUT` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/devices/push-token` | `POST` | `src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/user/devices/push-token` | `DELETE` | `src/features/notifications/services/notificationApiService.ts` | Integrated |
| `/api/v1/user/devices/{deviceUuid}` | `DELETE` | `src/features/notifications/services/notificationApiService.ts, src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/mistake-pool` | `GET` | `src/features/notes/services/workspaceApiService.ts` | Integrated |
| `/api/v1/user/notes` | `GET` | `src/features/notes/services/workspaceApiService.ts` | Integrated |
| `/api/v1/user/notes/{clientUuid}` | `PUT` | `src/features/notes/services/workspaceApiService.ts` | Integrated |
| `/api/v1/user/notes/{noteUuid}` | `DELETE` | `src/features/notes/services/workspaceApiService.ts` | Integrated |
| `/api/v1/user/password` | `PUT` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/profile` | `GET` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/profile` | `PATCH` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/profile/avatar` | `POST` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/user/subscriptions/history` | `GET` | `src/features/profile/services/profileApiService.ts` | Integrated |
| `/api/v1/audio/tracks/{track:uuid}/cover` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/audio/tracks/{track:uuid}/stream` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/audiobooks/{audiobook:uuid}/cover` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/chapters/{chapter:uuid}` | `GET` | — | Missing RN Integration |
| `/api/v1/classes/{video:uuid}/stream` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/classes/{video:uuid}/subtitles` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/classes/{video:uuid}/thumbnail` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/communities/{community:uuid}/join-requests/{requestUuid}/approve` | `POST` | — | Integrated (dynamic ${action}) |
| `/api/v1/communities/{community:uuid}/join-requests/{requestUuid}/reject` | `POST` | — | Integrated (dynamic ${action}) |
| `/api/v1/communities/{community:uuid}/members/{userUuid}/ban` | `POST` | — | Integrated (dynamic ${action}) |
| `/api/v1/communities/{community:uuid}/members/{userUuid}/mute` | `POST` | — | Integrated (dynamic ${action}) |
| `/api/v1/communities/{community:uuid}/members/{userUuid}/remove` | `POST` | — | Integrated (dynamic ${action}) |
| `/api/v1/communities/{community:uuid}/members/{userUuid}/unban` | `POST` | — | Integrated (dynamic ${action}) |
| `/api/v1/examinations/{exam:uuid}/configuration` | `GET` | — | Missing RN Integration |
| `/api/v1/examinations/{exam:uuid}/subjects` | `GET` | — | Missing RN Integration |
| `/api/v1/exams` | `GET` | — | Alias (covered by canonical route) |
| `/api/v1/exams/{exam:uuid}` | `GET` | — | Alias (covered by canonical route) |
| `/api/v1/features` | `GET` | — | Missing RN Integration |
| `/api/v1/home/dashboard` | `GET` | — | Alias (covered by canonical route) |
| `/api/v1/master/lookups` | `GET` | — | Missing RN Integration |
| `/api/v1/me/feature-access` | `GET` | — | Missing RN Integration |
| `/api/v1/me/features` | `GET` | — | Alias (covered by canonical route) |
| `/api/v1/offline-packages/versions/{version:uuid}/chunk/{index}` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/questions/{question:uuid}/audio/{lang}/{part}` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/study-materials/files/{file:uuid}/serve` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/user/avatar/{user:uuid}` | `GET` | — | Signed URL (dynamic) |
| `/api/v1/user/data-export/{exportJob:uuid}/download` | `GET` | — | Signed URL (dynamic) |
| `/admin/api/admin/reports/dashboard/overview` | `GET` | — | Admin-only |
| `/admin/api/admin/reports/exports` | `POST` | — | Admin-only |
| `/admin/api/admin/reports/schedules` | `GET` | — | Admin-only |
| `/admin/api/admin/reports/schedules` | `POST` | — | Admin-only |
| `/admin/api/admin/reports/{section}` | `GET` | — | Admin-only |
