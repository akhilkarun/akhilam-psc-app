import type { Href } from 'expo-router';
import type { TranslationKey } from '../i18n';
import type { DashboardIconName } from '../types/dashboard';
import type { ScreenId } from './routes';

export type BottomTabConfig = {
  id: 'home' | 'learn' | 'practice' | 'community' | 'profile';
  labelKey: TranslationKey;
  route: Href;
  icon: DashboardIconName;
  activeScreens: readonly ScreenId[];
  matchPath?: string;
};

export const BOTTOM_NAV_TABS: readonly BottomTabConfig[] = [
  {
    id: 'home',
    labelKey: 'dashboard.navHome',
    route: '/C1' as Href,
    icon: 'home',
    activeScreens: ['C1', 'C6', 'C11'],
  },
  {
    id: 'learn',
    labelKey: 'dashboard.navLearn',
    route: '/learn' as Href,
    icon: 'learn',
    activeScreens: ['D1', 'D7', 'H1', 'H5', 'I1', 'I2', 'I5', 'J1', 'J7'],
    matchPath: '/learn',
  },
  {
    id: 'practice',
    labelKey: 'dashboard.navPractice',
    route: '/practice' as Href,
    icon: 'practice',
    activeScreens: ['F1', 'F5', 'F16', 'G1', 'G14', 'G23'],
    matchPath: '/practice',
  },
  {
    id: 'community',
    labelKey: 'dashboard.navCommunity',
    route: '/community' as Href,
    icon: 'community',
    activeScreens: [],
    matchPath: '/community',
  },
  {
    id: 'profile',
    labelKey: 'dashboard.navProfile',
    route: '/L1' as Href,
    icon: 'profile',
    activeScreens: ['K1', 'L1', 'L10', 'M1', 'M9'],
  },
];

export type SidebarNavItem = {
  label: string;
  screen: ScreenId;
  badge?: string;
};

export type SidebarNavSection = {
  id: string;
  title: string;
  roles: readonly ('student' | 'guest')[];
  items: readonly SidebarNavItem[];
};

export const SIDEBAR_NAV_SECTIONS: readonly SidebarNavSection[] = [
  {
    id: 'core',
    title: 'Home & Discovery',
    roles: ['student', 'guest'],
    items: [
      { label: 'Home Dashboard', screen: 'C1' },
      { label: 'PSC Alerts', screen: 'C6', badge: '3' },
      { label: 'Global Search', screen: 'C11' },
      { label: 'Exam Categories', screen: 'D1' },
      { label: 'Syllabus & Roadmap', screen: 'D7' },
    ],
  },
  {
    id: 'practice',
    title: 'Practice & Exams',
    roles: ['student', 'guest'],
    items: [
      { label: 'PYQ Library', screen: 'E1' },
      { label: 'Offline Downloads', screen: 'E7' },
      { label: 'Question Bank', screen: 'F1' },
      { label: 'Difficult Questions', screen: 'F16' },
      { label: 'Mock Test Hub', screen: 'G1' },
      { label: 'Mock History', screen: 'G23' },
    ],
  },
  {
    id: 'study',
    title: 'Study & AI Mentor',
    roles: ['student', 'guest'],
    items: [
      { label: 'Study Planner', screen: 'H1' },
      { label: 'Focus Session', screen: 'H5' },
      { label: 'AI Mentor Hub', screen: 'I1' },
      { label: 'Bilingual AI Chat', screen: 'I2' },
      { label: 'Study Notes', screen: 'J1' },
      { label: 'Personal Notes', screen: 'J7' },
    ],
  },
  {
    id: 'account',
    title: 'Progress & Account',
    roles: ['student', 'guest'],
    items: [
      { label: 'Performance Analytics', screen: 'K1' },
      { label: 'Profile & Settings', screen: 'L1' },
      { label: 'Help & Account', screen: 'L10' },
      { label: 'System States', screen: 'M1' },
      { label: 'Permissions & Updates', screen: 'M9' },
    ],
  },
];
