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
    tint: '#1B439B',
    bgTint: '#EEF4FF',
    route: '/J1' as Href,
  },
  {
    id: 'mock-tests',
    titleKey: 'dashboard.qaMockTests',
    icon: 'clipboard',
    tint: '#D97706',
    bgTint: '#FEF3C7',
    route: '/G1' as Href,
  },
  {
    id: 'previous-questions',
    titleKey: 'dashboard.qaPreviousQuestions',
    icon: 'file',
    tint: '#059669',
    bgTint: '#ECFDF5',
    route: '/E1' as Href,
  },
  {
    id: 'current-affairs',
    titleKey: 'dashboard.qaCurrentAffairs',
    icon: 'newspaper',
    tint: '#2563EB',
    bgTint: '#EFF6FF',
    route: '/C6' as Href,
  },
  {
    id: 'daily-quiz',
    titleKey: 'dashboard.qaDailyQuiz',
    icon: 'zap',
    tint: '#EA580C',
    bgTint: '#FFF7ED',
    route: '/G6' as Href,
  },
  {
    id: 'my-courses',
    titleKey: 'dashboard.qaMyCourses',
    icon: 'cap',
    tint: '#102A6B',
    bgTint: '#E0E7FF',
    route: '/classes' as Href,
  },
  {
    id: 'bookmarks',
    titleKey: 'dashboard.qaBookmarks',
    icon: 'bookmark',
    tint: '#B45309',
    bgTint: '#FFFBEB',
    route: '/F16' as Href,
  },
  {
    id: 'community',
    titleKey: 'dashboard.qaCommunity',
    icon: 'users',
    tint: '#0D9488',
    bgTint: '#F0FDFA',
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
