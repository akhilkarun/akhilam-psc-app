import type { ScreenId } from './routes';

export type BottomTabConfig = {
  id: 'home' | 'practice' | 'alerts' | 'mentor' | 'progress';
  label: string;
  screen: ScreenId;
  icon: string;
  activeScreens: readonly ScreenId[];
};

export const BOTTOM_NAV_TABS: readonly BottomTabConfig[] = [
  {
    id: 'home',
    label: 'Home',
    screen: 'C1',
    icon: '⌂',
    activeScreens: ['C1', 'C11'],
  },
  {
    id: 'practice',
    label: 'Practice',
    screen: 'E1',
    icon: '▤',
    activeScreens: ['D1', 'D7', 'E1', 'E5', 'E7', 'E10', 'F1', 'F5', 'F16', 'G1', 'G14', 'G23'],
  },
  {
    id: 'alerts',
    label: 'Alerts',
    screen: 'C6',
    icon: '●',
    activeScreens: ['C6'],
  },
  {
    id: 'mentor',
    label: 'AI Mentor',
    screen: 'I1',
    icon: '✦',
    activeScreens: ['I1', 'I2', 'I5'],
  },
  {
    id: 'progress',
    label: 'Progress',
    screen: 'K1',
    icon: '▥',
    activeScreens: ['H1', 'H5', 'J1', 'J7', 'K1', 'L1', 'L10'],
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
