import type { Href } from 'expo-router';

export const SCREEN_IDS = [
  'A1', 'A5',
  'B1', 'B3', 'B5', 'B7', 'B10',
  'C1', 'C6', 'C11',
  'D1', 'D7',
  'E1', 'E5', 'E7', 'E10',
  'F1', 'F5', 'F16',
  'G1', 'G6', 'G14', 'G23',
  'H1', 'H5',
  'I1', 'I2', 'I5',
  'J1', 'J7',
  'K1',
  'L1', 'L10',
  'M1', 'M9',
] as const;

export type ScreenId = (typeof SCREEN_IDS)[number];

export type RouteCategory = 'public' | 'auth' | 'student' | 'system';

export type ScreenMeta = {
  id: ScreenId;
  section: string;
  category: RouteCategory;
  code: string;
  title: string;
  subtitle: string;
  hideNav?: boolean;
};

export const SCREEN_REGISTRY: Record<ScreenId, ScreenMeta> = {
  A1: { id: 'A1', section: 'A', category: 'public', code: 'A.1-A.4', title: 'Splash & App Initialization', subtitle: 'Splash and feature tour', hideNav: true },
  A5: { id: 'A5', section: 'A', category: 'public', code: 'A.5-A.10', title: 'Onboarding Preferences', subtitle: 'Language, goal, category and study time', hideNav: true },
  B1: { id: 'B1', section: 'B', category: 'auth', code: 'B.1-B.2', title: 'Mobile Number Login', subtitle: 'OTP login', hideNav: true },
  B3: { id: 'B3', section: 'B', category: 'auth', code: 'B.3-B.4', title: 'OTP Verification', subtitle: 'Resend and verification states', hideNav: true },
  B5: { id: 'B5', section: 'B', category: 'auth', code: 'B.5-B.6', title: 'Create Student Account', subtitle: 'Registration and student profile', hideNav: true },
  B7: { id: 'B7', section: 'B', category: 'auth', code: 'B.7-B.9', title: 'Recovery, Success & Guest', subtitle: 'Recovery and authentication states', hideNav: true },
  B10: { id: 'B10', section: 'B', category: 'auth', code: 'B.10', title: 'Google Sign-In', subtitle: 'Mock account picker', hideNav: true },
  C1: { id: 'C1', section: 'C', category: 'student', code: 'C.1-C.12', title: 'Home Dashboard', subtitle: 'Daily plan, streak and quick access' },
  C6: { id: 'C6', section: 'C', category: 'student', code: 'C.6-C.10', title: 'PSC Alerts', subtitle: 'Upcoming exams and notifications' },
  C11: { id: 'C11', section: 'C', category: 'student', code: 'C.11-C.12', title: 'Global Search', subtitle: 'Search across the app' },
  D1: { id: 'D1', section: 'D', category: 'student', code: 'D.1-D.6', title: 'Exam Categories', subtitle: '10th, 12th, degree and technical exams' },
  D7: { id: 'D7', section: 'D', category: 'student', code: 'D.7-D.12', title: 'Syllabus & Roadmap', subtitle: 'Exam details and preparation plan' },
  E1: { id: 'E1', section: 'E', category: 'student', code: 'E.1-E.4, E.14', title: 'PYQ Library', subtitle: 'Year, exam and subject filters' },
  E5: { id: 'E5', section: 'E', category: 'student', code: 'E.5-E.6', title: 'Paper Details & PDF', subtitle: 'Native PDF viewer simulation' },
  E7: { id: 'E7', section: 'E', category: 'student', code: 'E.7-E.9', title: 'Offline Downloads', subtitle: 'Download progress and library' },
  E10: { id: 'E10', section: 'E', category: 'student', code: 'E.10-E.13', title: 'PYQ Practice', subtitle: 'Answers, explanations and summary' },
  F1: { id: 'F1', section: 'F', category: 'student', code: 'F.1-F.4', title: 'Question Bank', subtitle: 'Subjects, topics and chapters' },
  F5: { id: 'F5', section: 'F', category: 'student', code: 'F.5-F.14', title: 'Topic Learning', subtitle: 'MCQ, feedback, bookmark and report' },
  F16: { id: 'F16', section: 'F', category: 'student', code: 'F.15-F.17', title: 'Revision & Difficult Questions', subtitle: 'Topic summary and hard questions' },
  G1: { id: 'G1', section: 'G', category: 'student', code: 'G.1-G.5', title: 'Mock Test Hub', subtitle: 'Test details and instructions' },
  G6: { id: 'G6', section: 'G', category: 'student', code: 'G.6-G.13', title: 'Mock Test Player', subtitle: 'Timer, palette and submission', hideNav: true },
  G14: { id: 'G14', section: 'G', category: 'student', code: 'G.14-G.23', title: 'Mock Test Results', subtitle: 'Scorecard, rank and solutions' },
  G23: { id: 'G23', section: 'G', category: 'student', code: 'G.23', title: 'Mock Test History', subtitle: 'Completed test attempts' },
  H1: { id: 'H1', section: 'H', category: 'student', code: 'H.1-H.8', title: 'Study Planner', subtitle: 'Daily, weekly and monthly plan' },
  H5: { id: 'H5', section: 'H', category: 'student', code: 'H.5-H.12', title: 'Focus Session', subtitle: 'Timer and streak recovery' },
  I1: { id: 'I1', section: 'I', category: 'student', code: 'I.1-I.10', title: 'AI Mentor', subtitle: 'AI learning assistant hub' },
  I2: { id: 'I2', section: 'I', category: 'student', code: 'I.2-I.4', title: 'Bilingual AI Chat', subtitle: 'Malayalam and English chat' },
  I5: { id: 'I5', section: 'I', category: 'student', code: 'I.5-I.10', title: 'AI Explanations & States', subtitle: 'MCQs, notes and fallback state' },
  J1: { id: 'J1', section: 'J', category: 'student', code: 'J.1-J.6', title: 'Study Notes Library', subtitle: 'Reader, PDF and downloads' },
  J7: { id: 'J7', section: 'J', category: 'student', code: 'J.7-J.10', title: 'Personal Notes', subtitle: 'Create, edit and saved notes' },
  K1: { id: 'K1', section: 'K', category: 'student', code: 'K.1-K.10', title: 'Performance Analytics', subtitle: 'Readiness, trends and badges' },
  L1: { id: 'L1', section: 'L', category: 'student', code: 'L.1-L.9', title: 'Profile & Settings', subtitle: 'Profile, preferences and subscription' },
  L10: { id: 'L10', section: 'L', category: 'student', code: 'L.10-L.17', title: 'Help & Account', subtitle: 'FAQ, support, legal and account' },
  M1: { id: 'M1', section: 'M', category: 'system', code: 'M.1-M.8', title: 'System States', subtitle: 'Empty, loading, offline and error states' },
  M9: { id: 'M9', section: 'M', category: 'system', code: 'M.9-M.13', title: 'Permissions & Updates', subtitle: 'Permission and confirmation states' },
};

export function isValidScreenId(value: string | undefined): value is ScreenId {
  if (!value) return false;
  return Object.prototype.hasOwnProperty.call(SCREEN_REGISTRY, value);
}

export function getScreenMeta(id: ScreenId): ScreenMeta {
  return SCREEN_REGISTRY[id];
}

export function screenHref(id: ScreenId): Href {
  return `/${id}` as Href;
}
