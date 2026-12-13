import type { ComponentType } from 'react';
import { type Href, useLocalSearchParams } from 'expo-router';
import { AppHeader, LanguageToggle } from '../src/components/ui/AppPrimitives';
import { getScreenMeta, isValidScreenId, type ScreenId } from '../src/config/routes';
import { AiBilingualChatScreen } from '../src/features/ai-mentor/AiBilingualChatScreen';
import { AiExplanationsScreen } from '../src/features/ai-mentor/AiExplanationsScreen';
import { AiMentorHubScreen } from '../src/features/ai-mentor/AiMentorHubScreen';
import { PerformanceAnalyticsScreen } from '../src/features/analytics/PerformanceAnalyticsScreen';
import { GoogleSignInScreen } from '../src/features/auth/GoogleSignInScreen';
import { MobileLoginScreen } from '../src/features/auth/MobileLoginScreen';
import { OtpVerificationScreen } from '../src/features/auth/OtpVerificationScreen';
import { RecoveryAndSuccessScreen } from '../src/features/auth/RecoveryAndSuccessScreen';
import { RegisterAccountScreen } from '../src/features/auth/RegisterAccountScreen';
import { AlertsScreen } from '../src/features/dashboard/AlertsScreen';
import { GlobalSearchScreen } from '../src/features/dashboard/GlobalSearchScreen';
import { HomeDashboardScreen } from '../src/features/dashboard/HomeDashboardScreen';
import { ExamCategoriesScreen } from '../src/features/exams/ExamCategoriesScreen';
import { SyllabusRoadmapScreen } from '../src/features/exams/SyllabusRoadmapScreen';
import { MockTestHistoryScreen } from '../src/features/mock-tests/MockTestHistoryScreen';
import { MockTestHubScreen } from '../src/features/mock-tests/MockTestHubScreen';
import { MockTestPlayerScreen } from '../src/features/mock-tests/MockTestPlayerScreen';
import { MockTestResultsScreen } from '../src/features/mock-tests/MockTestResultsScreen';
import { PersonalNotesScreen } from '../src/features/notes/PersonalNotesScreen';
import { StudyNotesLibraryScreen } from '../src/features/notes/StudyNotesLibraryScreen';
import { OnboardingPreferencesScreen } from '../src/features/onboarding/OnboardingPreferencesScreen';
import { SplashScreen } from '../src/features/onboarding/SplashScreen';
import { FocusSessionScreen } from '../src/features/planner/FocusSessionScreen';
import { StudyPlannerScreen } from '../src/features/planner/StudyPlannerScreen';
import { HelpAndAccountScreen } from '../src/features/profile/HelpAndAccountScreen';
import { ProfileSettingsScreen } from '../src/features/profile/ProfileSettingsScreen';
import { OfflineDownloadsScreen } from '../src/features/pyq/OfflineDownloadsScreen';
import { PyqLibraryScreen } from '../src/features/pyq/PyqLibraryScreen';
import { PyqPdfViewerScreen } from '../src/features/pyq/PyqPdfViewerScreen';
import { PyqPracticeScreen } from '../src/features/pyq/PyqPracticeScreen';
import { QuestionBankScreen } from '../src/features/question-bank/QuestionBankScreen';
import { RevisionDifficultScreen } from '../src/features/question-bank/RevisionDifficultScreen';
import { TopicLearningScreen } from '../src/features/question-bank/TopicLearningScreen';
import { NotFoundScreen } from '../src/features/system/NotFoundScreen';
import { PermissionsUpdatesScreen } from '../src/features/system/PermissionsUpdatesScreen';
import { SystemStatesScreen } from '../src/features/system/SystemStatesScreen';
import { AppShell } from '../src/layouts/AppShell';

const SCREEN_COMPONENTS: Record<ScreenId, ComponentType> = {
  A1: SplashScreen,
  A5: OnboardingPreferencesScreen,
  B1: MobileLoginScreen,
  B3: OtpVerificationScreen,
  B5: RegisterAccountScreen,
  B7: RecoveryAndSuccessScreen,
  B10: GoogleSignInScreen,
  C1: HomeDashboardScreen,
  C6: AlertsScreen,
  C11: GlobalSearchScreen,
  D1: ExamCategoriesScreen,
  D7: SyllabusRoadmapScreen,
  E1: PyqLibraryScreen,
  E5: PyqPdfViewerScreen,
  E7: OfflineDownloadsScreen,
  E10: PyqPracticeScreen,
  F1: QuestionBankScreen,
  F5: TopicLearningScreen,
  F16: RevisionDifficultScreen,
  G1: MockTestHubScreen,
  G6: MockTestPlayerScreen,
  G14: MockTestResultsScreen,
  G23: MockTestHistoryScreen,
  H1: StudyPlannerScreen,
  H5: FocusSessionScreen,
  I1: AiMentorHubScreen,
  I2: AiBilingualChatScreen,
  I5: AiExplanationsScreen,
  J1: StudyNotesLibraryScreen,
  J7: PersonalNotesScreen,
  K1: PerformanceAnalyticsScreen,
  L1: ProfileSettingsScreen,
  L10: HelpAndAccountScreen,
  M1: SystemStatesScreen,
  M9: PermissionsUpdatesScreen,
};

export default function ScreenRoute() {
  const { screen } = useLocalSearchParams<{ screen?: string }>();

  if (!isValidScreenId(screen)) {
    return (
      <AppShell currentScreen="C1" hideNav>
        <NotFoundScreen requestedRoute={screen} />
      </AppShell>
    );
  }

  const meta = getScreenMeta(screen);
  const ScreenComponent = SCREEN_COMPONENTS[screen];
  const hideHeader = screen === 'A1' || screen === 'C1' || screen === 'G6';
  const showBack = screen !== 'A1' && screen !== 'C1' && screen !== 'B1';

  const header = hideHeader ? undefined : (
    <AppHeader
      title={meta.title}
      subtitle={meta.code}
      showBack={showBack}
      fallbackHref={meta.category === 'auth' ? ('/login' as Href) : ('/C1' as Href)}
      right={<LanguageToggle />}
    />
  );

  return (
    <AppShell currentScreen={screen} hideNav={meta.hideNav} header={header}>
      <ScreenComponent />
    </AppShell>
  );
}
