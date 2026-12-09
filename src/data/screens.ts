export type ScreenItem = {
  id: string;
  section: string;
  code: string;
  title: string;
  subtitle: string;
  hideNav?: boolean;
};

export const screens: ScreenItem[] = [
  { id: 'A1', section: 'A', code: 'A.1-A.4', title: 'Splash & App Initialization', subtitle: 'Splash and feature tour', hideNav: true },
  { id: 'A5', section: 'A', code: 'A.5-A.10', title: 'Onboarding Preferences', subtitle: 'Language, goal, category and study time', hideNav: true },
  { id: 'B1', section: 'B', code: 'B.1-B.2', title: 'Mobile Number Login', subtitle: 'OTP login', hideNav: true },
  { id: 'B3', section: 'B', code: 'B.3-B.4', title: 'OTP Verification', subtitle: 'Resend and verification states', hideNav: true },
  { id: 'B5', section: 'B', code: 'B.5-B.6', title: 'Create Student Account', subtitle: 'Registration and student profile', hideNav: true },
  { id: 'B7', section: 'B', code: 'B.7-B.9', title: 'Recovery, Success & Guest', subtitle: 'Recovery and authentication states', hideNav: true },
  { id: 'B10', section: 'B', code: 'B.10', title: 'Google Sign-In', subtitle: 'Mock account picker', hideNav: true },
  { id: 'C1', section: 'C', code: 'C.1-C.12', title: 'Home Dashboard', subtitle: 'Daily plan, streak and quick access' },
  { id: 'C6', section: 'C', code: 'C.6-C.10', title: 'PSC Alerts', subtitle: 'Upcoming exams and notifications' },
  { id: 'C11', section: 'C', code: 'C.11-C.12', title: 'Global Search', subtitle: 'Search across the app' },
  { id: 'D1', section: 'D', code: 'D.1-D.6', title: 'Exam Categories', subtitle: '10th, 12th, degree and technical exams' },
  { id: 'D7', section: 'D', code: 'D.7-D.12', title: 'Syllabus & Roadmap', subtitle: 'Exam details and preparation plan' },
  { id: 'E1', section: 'E', code: 'E.1-E.4, E.14', title: 'PYQ Library', subtitle: 'Year, exam and subject filters' },
  { id: 'E5', section: 'E', code: 'E.5-E.6', title: 'Paper Details & PDF', subtitle: 'Native PDF viewer simulation' },
  { id: 'E7', section: 'E', code: 'E.7-E.9', title: 'Offline Downloads', subtitle: 'Download progress and library' },
  { id: 'E10', section: 'E', code: 'E.10-E.13', title: 'PYQ Practice', subtitle: 'Answers, explanations and summary' },
  { id: 'F1', section: 'F', code: 'F.1-F.4', title: 'Question Bank', subtitle: 'Subjects, topics and chapters' },
  { id: 'F5', section: 'F', code: 'F.5-F.14', title: 'Topic Learning', subtitle: 'MCQ, feedback, bookmark and report' },
  { id: 'F16', section: 'F', code: 'F.15-F.17', title: 'Revision & Difficult Questions', subtitle: 'Topic summary and hard questions' },
  { id: 'G1', section: 'G', code: 'G.1-G.5', title: 'Mock Test Hub', subtitle: 'Test details and instructions' },
  { id: 'G6', section: 'G', code: 'G.6-G.13', title: 'Mock Test Player', subtitle: 'Timer, palette and submission', hideNav: true },
  { id: 'G14', section: 'G', code: 'G.14-G.23', title: 'Mock Test Results', subtitle: 'Scorecard, rank and solutions' },
  { id: 'G23', section: 'G', code: 'G.23', title: 'Mock Test History', subtitle: 'Completed test attempts' },
  { id: 'H1', section: 'H', code: 'H.1-H.8', title: 'Study Planner', subtitle: 'Daily, weekly and monthly plan' },
  { id: 'H5', section: 'H', code: 'H.5-H.12', title: 'Focus Session', subtitle: 'Timer and streak recovery' },
  { id: 'I1', section: 'I', code: 'I.1-I.10', title: 'AI Mentor', subtitle: 'AI learning assistant hub' },
  { id: 'I2', section: 'I', code: 'I.2-I.4', title: 'Bilingual AI Chat', subtitle: 'Malayalam and English chat' },
  { id: 'I5', section: 'I', code: 'I.5-I.10', title: 'AI Explanations & States', subtitle: 'MCQs, notes and fallback state' },
  { id: 'J1', section: 'J', code: 'J.1-J.6', title: 'Study Notes Library', subtitle: 'Reader, PDF and downloads' },
  { id: 'J7', section: 'J', code: 'J.7-J.10', title: 'Personal Notes', subtitle: 'Create, edit and saved notes' },
  { id: 'K1', section: 'K', code: 'K.1-K.10', title: 'Performance Analytics', subtitle: 'Readiness, trends and badges' },
  { id: 'L1', section: 'L', code: 'L.1-L.9', title: 'Profile & Settings', subtitle: 'Profile, preferences and subscription' },
  { id: 'L10', section: 'L', code: 'L.10-L.17', title: 'Help & Account', subtitle: 'FAQ, support, legal and account' },
  { id: 'M1', section: 'M', code: 'M.1-M.8', title: 'System States', subtitle: 'Empty, loading, offline and error states' },
  { id: 'M9', section: 'M', code: 'M.9-M.13', title: 'Permissions & Updates', subtitle: 'Permission and confirmation states' },
];
