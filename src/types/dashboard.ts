import type { Href } from 'expo-router';
import type { TranslationKey } from '../i18n';

export type DashboardIconName =
  | 'book'
  | 'clipboard'
  | 'file'
  | 'newspaper'
  | 'zap'
  | 'cap'
  | 'bookmark'
  | 'users'
  | 'bell'
  | 'clock'
  | 'trophy'
  | 'flame'
  | 'home'
  | 'learn'
  | 'practice'
  | 'community'
  | 'profile';

export type QuickAccessItem = {
  id: string;
  titleKey: TranslationKey;
  icon: DashboardIconName;
  tint: string;
  bgTint: string;
  route: Href;
};

export type ContinueLessonItem = {
  id: string;
  titleKey: TranslationKey;
  courseKey: TranslationKey;
  chapterKey: TranslationKey;
  progress: number;
  durationMinutes: number;
  accentColor: string;
  route: Href;
};

export type DailyQuizInfo = {
  questionsCountKey: TranslationKey;
  durationKey: TranslationKey;
  topicKey: TranslationKey;
  rewardKey: TranslationKey;
  route: Href;
};

export type UpcomingExamItem = {
  id: string;
  titleKey: TranslationKey;
  dateKey: TranslationKey;
  categoryKey: TranslationKey;
  urgent?: boolean;
  route: Href;
};

export type LearningStatItem = {
  id: string;
  labelKey: TranslationKey;
  valueKey: TranslationKey;
  icon: DashboardIconName;
  tint: string;
  bgTint: string;
};

export type CurrentAffairItem = {
  id: string;
  headlineKey: TranslationKey;
  categoryKey: TranslationKey;
  dateKey: TranslationKey;
  summaryKey: TranslationKey;
};

export type CommunityPostItem = {
  id: string;
  userKey: TranslationKey;
  initials: string;
  avatarBg: string;
  timeKey: TranslationKey;
  questionKey: TranslationKey;
  repliesCount: number;
};
