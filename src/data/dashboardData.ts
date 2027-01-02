import type { Href } from 'expo-router';
import type {
  CommunityPostItem,
  ContinueLessonItem,
  CurrentAffairItem,
  DailyQuizInfo,
  LearningStatItem,
  QuickAccessItem,
  UpcomingExamItem,
} from '../types/dashboard';

export const DASHBOARD_USER = {
  name: 'Rahul',
  initials: 'RK',
  unreadNotifications: 3,
} as const;

export const PREPARATION_SUMMARY = {
  progressPercent: 68,
  completedLessons: 34,
  totalLessons: 50,
  route: '/F5' as Href,
} as const;

export const QUICK_ACCESS_ITEMS: readonly QuickAccessItem[] = [
  {
    id: 'study-materials',
    titleKey: 'dashboard.qaStudyMaterials',
    icon: 'book',
    tint: '#4F46E5',
    bgTint: 'rgba(79,70,229,0.11)',
    route: '/J1' as Href,
  },
  {
    id: 'mock-tests',
    titleKey: 'dashboard.qaMockTests',
    icon: 'clipboard',
    tint: '#D97706',
    bgTint: 'rgba(217,119,6,0.12)',
    route: '/G1' as Href,
  },
  {
    id: 'previous-questions',
    titleKey: 'dashboard.qaPreviousQuestions',
    icon: 'file',
    tint: '#059669',
    bgTint: 'rgba(5,150,105,0.11)',
    route: '/E1' as Href,
  },
  {
    id: 'current-affairs',
    titleKey: 'dashboard.qaCurrentAffairs',
    icon: 'newspaper',
    tint: '#2563EB',
    bgTint: 'rgba(37,99,235,0.11)',
    route: '/current-affairs' as Href,
  },
  {
    id: 'daily-quiz',
    titleKey: 'dashboard.qaDailyQuiz',
    icon: 'zap',
    tint: '#EA580C',
    bgTint: 'rgba(234,88,12,0.11)',
    route: '/daily-quiz' as Href,
  },
  {
    id: 'my-courses',
    titleKey: 'dashboard.qaMyCourses',
    icon: 'cap',
    tint: '#7C3AED',
    bgTint: 'rgba(124,58,237,0.11)',
    route: '/classes' as Href,
  },
  {
    id: 'bookmarks',
    titleKey: 'dashboard.qaBookmarks',
    icon: 'bookmark',
    tint: '#E11D48',
    bgTint: 'rgba(225,29,72,0.11)',
    route: '/bookmarks' as Href,
  },
  {
    id: 'community',
    titleKey: 'dashboard.qaCommunity',
    icon: 'users',
    tint: '#0D9488',
    bgTint: 'rgba(13,148,136,0.11)',
    route: '/community' as Href,
  },
];

export const CONTINUE_LEARNING_ITEMS: readonly ContinueLessonItem[] = [
  {
    id: 'kerala-history',
    titleKey: 'dashboard.courseHistory',
    courseKey: 'dashboard.courseHistoryTrack',
    chapterKey: 'dashboard.courseHistoryChapter',
    progress: 65,
    durationMinutes: 25,
    accentColor: '#1B439B',
    route: '/F5' as Href,
  },
  {
    id: 'indian-constitution',
    titleKey: 'dashboard.courseConstitution',
    courseKey: 'dashboard.courseConstitutionTrack',
    chapterKey: 'dashboard.courseConstitutionChapter',
    progress: 40,
    durationMinutes: 35,
    accentColor: '#F97316',
    route: '/F5' as Href,
  },
];

export const DAILY_QUIZ_INFO: DailyQuizInfo = {
  questionsCountKey: 'dashboard.dailyQuizQuestions',
  durationKey: 'dashboard.dailyQuizDuration',
  topicKey: 'dashboard.dailyQuizTopic',
  rewardKey: 'dashboard.dailyQuizReward',
  route: '/G6' as Href,
};

export const UPCOMING_EXAMS: readonly UpcomingExamItem[] = [
  {
    id: 'exam-1',
    titleKey: 'dashboard.exam1Title',
    dateKey: 'dashboard.exam1Date',
    categoryKey: 'dashboard.exam1Category',
    urgent: true,
    route: '/G1' as Href,
  },
  {
    id: 'exam-2',
    titleKey: 'dashboard.exam2Title',
    dateKey: 'dashboard.exam2Date',
    categoryKey: 'dashboard.exam2Category',
    route: '/G1' as Href,
  },
  {
    id: 'exam-3',
    titleKey: 'dashboard.exam3Title',
    dateKey: 'dashboard.exam3Date',
    categoryKey: 'dashboard.exam3Category',
    route: '/G1' as Href,
  },
];

export const LEARNING_STATISTICS: readonly LearningStatItem[] = [
  {
    id: 'hours',
    labelKey: 'dashboard.statHoursLabel',
    valueKey: 'dashboard.statHoursValue',
    icon: 'clock',
    tint: '#1B439B',
    bgTint: '#EEF4FF',
  },
  {
    id: 'tests',
    labelKey: 'dashboard.statTestsLabel',
    valueKey: 'dashboard.statTestsValue',
    icon: 'clipboard',
    tint: '#059669',
    bgTint: '#ECFDF5',
  },
  {
    id: 'score',
    labelKey: 'dashboard.statScoreLabel',
    valueKey: 'dashboard.statScoreValue',
    icon: 'trophy',
    tint: '#D97706',
    bgTint: '#FEF3C7',
  },
  {
    id: 'streak',
    labelKey: 'dashboard.statStreakLabel',
    valueKey: 'dashboard.statStreakValue',
    icon: 'flame',
    tint: '#EA580C',
    bgTint: '#FFF7ED',
  },
];

export const CURRENT_AFFAIRS_ITEMS: readonly CurrentAffairItem[] = [
  {
    id: 'ca-1',
    headlineKey: 'dashboard.ca1Headline',
    categoryKey: 'dashboard.ca1Category',
    dateKey: 'dashboard.ca1Date',
    summaryKey: 'dashboard.ca1Summary',
  },
  {
    id: 'ca-2',
    headlineKey: 'dashboard.ca2Headline',
    categoryKey: 'dashboard.ca2Category',
    dateKey: 'dashboard.ca2Date',
    summaryKey: 'dashboard.ca2Summary',
  },
  {
    id: 'ca-3',
    headlineKey: 'dashboard.ca3Headline',
    categoryKey: 'dashboard.ca3Category',
    dateKey: 'dashboard.ca3Date',
    summaryKey: 'dashboard.ca3Summary',
  },
];

export const COMMUNITY_PREVIEW_POSTS: readonly CommunityPostItem[] = [
  {
    id: 'disc-1',
    userKey: 'dashboard.disc1User',
    initials: 'AM',
    avatarBg: '#1B439B',
    timeKey: 'dashboard.disc1Time',
    questionKey: 'dashboard.disc1Question',
    repliesCount: 14,
  },
  {
    id: 'disc-2',
    userKey: 'dashboard.disc2User',
    initials: 'VP',
    avatarBg: '#F97316',
    timeKey: 'dashboard.disc2Time',
    questionKey: 'dashboard.disc2Question',
    repliesCount: 9,
  },
  {
    id: 'disc-3',
    userKey: 'dashboard.disc3User',
    initials: 'FN',
    avatarBg: '#059669',
    timeKey: 'dashboard.disc3Time',
    questionKey: 'dashboard.disc3Question',
    repliesCount: 6,
  },
];
