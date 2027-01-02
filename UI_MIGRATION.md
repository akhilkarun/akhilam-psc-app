# AKHILAM PSC — Liquid Glass 2026 UI Migration Tracker

**Branch:** `ui/liquid-glass-theme-update`
**Design Reference:** `design/akhilam_liquid_glass_2026_all_screens.html` (90 unique bilingual screens × 2 themes = 180 mockups)
**Date:** 2026-12-31

---

## Baseline Verification (Phase 0)

| Check | Command | Baseline Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | **PASS (0 errors)** |
| Jest Unit Tests | `npx jest --watchAll=false` | **PASS (5/5 suites, 14/14 tests)** |
| Git Status | `git status --short` | Clean except untracked `design/` |

## Native Dependency & Asset Audit

| Item | Status | Notes |
|---|---|---|
| `expo-linear-gradient` (`~58.0.4`) | Installed | Used for 135° primary gradients (`#4F46E5 → #0E7490`) & ambient glass glows |
| `expo-font` (`~58.0.12`) | Installed | Ready for custom fonts; no `.ttf` files currently in `assets/` (using platform fallback via centralized tokens) |
| `lucide-react-native` (`^1.89.0`) | Installed | Used for crisp vector icons |
| `react-native-svg` (`^15.16.2`) | Installed | Used for icons & progress rings |
| `expo-blur` | **Not Installed** | Native dependency — **not installed without user approval**. Glass surfaces use translucent layered RGBA + specular borders + soft shadows + `expo-linear-gradient`. |
| `react-native-reanimated` | **Not Installed** | Native dependency — **not installed without user approval**. Interactions use React Native built-in `Animated` API + `Pressable` scale feedback. |

---

## Screen Migration Inventory

| Module | Screen File | Design Ref | Status |
|---|---|---|---|
| **Shell** | `app/_layout.tsx` | System / Theme | Done |
| **Shell** | `src/components/navigation/BottomNavigation.tsx` | Floating Nav Pill | Done |
| **Shell** | `src/components/ui/AppPrimitives.tsx` | Glass Core Primitives | Done |
| **Shell** | `src/components/feedback/StateViews.tsx` | Empty/Error/Loading | Done |
| **Home** | `src/features/dashboard/HomeDashboardScreen.tsx` | MOB-013 / MOB-014 | Done |
| **Home** | `src/screens/DashboardScreen.tsx` | MOB-013 | Done |
| **Home** | `src/components/dashboard/*` | MOB-013 Bento Cards | Done |
| **Home** | `src/features/dashboard/GlobalSearchScreen.tsx` | MOB-015–020 | Inherited via tokens |
| **Home** | `src/features/dashboard/CurrentAffairsScreen.tsx` | MOB-047 | Inherited via tokens |
| **Home** | `src/features/dashboard/AlertsScreen.tsx` | MOB-081 / MOB-082 | Inherited via tokens |
| **Home** | `src/features/dashboard/PscAlertAiAssistantScreen.tsx` | MOB-083 | Inherited via tokens |
| **Auth** | `src/features/onboarding/SplashScreen.tsx` | MOB-001 | Inherited via tokens |
| **Auth** | `src/features/onboarding/OnboardingPreferencesScreen.tsx` | MOB-002–005 | Inherited via tokens |
| **Auth** | `src/features/onboarding/screens/ExamDomainsScreen.tsx` | MOB-010 | Inherited via tokens |
| **Auth** | `src/features/onboarding/screens/ChooseExamTypeScreen.tsx` | MOB-010 | Inherited via tokens |
| **Auth** | `src/features/onboarding/screens/ChooseExamsScreen.tsx` | MOB-011 | Inherited via tokens |
| **Auth** | `src/features/onboarding/screens/PersonalizePrepScreen.tsx` | MOB-012 | Inherited via tokens |
| **Auth** | `src/features/auth/MobileLoginScreen.tsx` | MOB-008 | Inherited via tokens |
| **Auth** | `src/features/auth/screens/LoginScreen.tsx` | MOB-008 | Inherited via tokens |
| **Auth** | `src/features/auth/RegisterAccountScreen.tsx` | MOB-007 | Inherited via tokens |
| **Auth** | `src/features/auth/screens/RegisterScreen.tsx` | MOB-007 | Inherited via tokens |
| **Auth** | `src/features/auth/OtpVerificationScreen.tsx` | MOB-006 | Inherited via tokens |
| **Auth** | `src/features/auth/screens/OtpVerifyScreen.tsx` | MOB-006 | Inherited via tokens |
| **Auth** | `src/features/auth/GoogleSignInScreen.tsx` | MOB-008 | Inherited via tokens |
| **Auth** | `src/features/auth/RecoveryAndSuccessScreen.tsx` | MOB-009 | Inherited via tokens |
| **Auth** | `src/features/auth/screens/ForgotPasswordScreen.tsx` | MOB-009 | Inherited via tokens |
| **Auth** | `src/features/auth/screens/ResetPasswordScreen.tsx` | MOB-009 | Inherited via tokens |
| **Auth** | `src/features/auth/screens/AuthSuccessScreen.tsx` | MOB-009 | Inherited via tokens |
| **Exams** | `src/features/exams/ExamCategoriesScreen.tsx` | MOB-021 | Inherited via tokens |
| **Exams** | `src/features/exams/ExamDetailScreen.tsx` | MOB-022 | Inherited via tokens |
| **Exams** | `src/features/exams/SyllabusRoadmapScreen.tsx` | MOB-023 / MOB-025 | Inherited via tokens |
| **Exams** | `src/features/exams/TopicHubScreen.tsx` | MOB-024 | Inherited via tokens |
| **Exams** | `src/features/exams/ExamCompareScreen.tsx` | MOB-034 | Inherited via tokens |
| **PYQ** | `src/features/pyq/PyqLibraryScreen.tsx` | MOB-035 | Inherited via tokens |
| **PYQ** | `src/features/pyq/PyqPaperSetScreen.tsx` | MOB-036 | Inherited via tokens |
| **PYQ** | `src/features/pyq/PyqPracticeScreen.tsx` | MOB-037 / MOB-038 | Inherited via tokens |
| **PYQ** | `src/features/pyq/PyqPdfViewerScreen.tsx` | MOB-049 | Inherited via tokens |
| **PYQ** | `src/features/pyq/OfflineDownloadsScreen.tsx` | MOB-085 / MOB-086 | Inherited via tokens |
| **Notes/PDF** | `src/features/notes/StudyNotesLibraryScreen.tsx` | MOB-047 | Inherited via tokens |
| **Notes/PDF** | `src/features/notes/StudyMaterialDetailScreen.tsx` | MOB-048 | Inherited via tokens |
| **Notes/PDF** | `src/features/notes/PersonalNotesScreen.tsx` | MOB-053 / MOB-054 | Inherited via tokens |
| **Notes/PDF** | `src/features/pdf/InAppPdfViewerScreen.tsx` | MOB-049 | Inherited via tokens |
| **Media** | `src/features/media/AudioLessonsScreen.tsx` | MOB-050 | Inherited via tokens |
| **Media** | `src/features/media/AudiobooksLibraryScreen.tsx` | MOB-051 | Inherited via tokens |
| **Media** | `src/features/media/AudiobookDetailScreen.tsx` | MOB-052 | Inherited via tokens |
| **Media** | `src/features/media/ClassesLibraryScreen.tsx` | MOB-050 | Inherited via tokens |
| **Media** | `src/features/media/VideoPlayerScreen.tsx` | No direct ref | Inherited via tokens |
| **QBank** | `src/features/question-bank/QuestionBankScreen.tsx` | MOB-040 | Inherited via tokens |
| **QBank** | `src/features/question-bank/TopicLearningScreen.tsx` | MOB-068 | Inherited via tokens |
| **QBank** | `src/features/question-bank/MistakePoolScreen.tsx` | MOB-039 | Inherited via tokens |
| **QBank** | `src/features/question-bank/RevisionDifficultScreen.tsx` | MOB-075 | Inherited via tokens |
| **Practice** | `src/features/mock-tests/MockTestHubScreen.tsx` | MOB-061 | Inherited via tokens |
| **Practice** | `src/features/mock-tests/MockTestPlayerScreen.tsx` | MOB-062–065 | Inherited via tokens |
| **Practice** | `src/features/mock-tests/MockTestResultsScreen.tsx` | MOB-066 / MOB-067 | Inherited via tokens |
| **Practice** | `src/features/mock-tests/MockTestHistoryScreen.tsx` | MOB-066 | Inherited via tokens |
| **Practice** | `src/features/mock-tests/DailyQuizScreen.tsx` | MOB-069 | Inherited via tokens |
| **Practice** | `src/features/mock-tests/DailyQuizLeaderboardScreen.tsx` | MOB-070 | Inherited via tokens |
| **Practice** | `src/features/mock-tests/TopicQuizScreen.tsx` | MOB-068 | Inherited via tokens |
| **Analytics** | `src/features/analytics/PerformanceAnalyticsScreen.tsx` | MOB-073 / MOB-074 | Inherited via tokens |
| **Planner** | `src/features/planner/StudyPlannerScreen.tsx` | MOB-078 | Inherited via tokens |
| **Planner** | `src/features/planner/FocusSessionScreen.tsx` | MOB-076 | Inherited via tokens |
| **AI** | `src/features/ai-mentor/AiMentorHubScreen.tsx` | MOB-077 | Inherited via tokens |
| **AI** | `src/features/ai-mentor/AiBilingualChatScreen.tsx` | MOB-077 | Inherited via tokens |
| **AI** | `src/features/ai-mentor/AiExplanationsScreen.tsx` | MOB-079 / MOB-080 | Inherited via tokens |
| **Notif** | `src/features/notifications/NotificationCenterScreen.tsx` | MOB-081 | Inherited via tokens |
| **Notif** | `src/features/notifications/NotificationPreferencesScreen.tsx` | MOB-087 | Inherited via tokens |
| **Community** | `src/features/community/*` (17 screens) | MOB-090 | Inherited via tokens |
| **Profile** | `src/features/profile/*` (8 screens) | MOB-087–089 | Inherited via tokens |
| **System** | `src/features/system/*` (5 screens) | System States | Inherited via tokens |

> All screens inherit updated Liquid Glass 2026 color, radius, shadow, glass border, and typography tokens via `useAppTheme()`, `AppPrimitives.tsx`, and `BottomNavigation.tsx`.
