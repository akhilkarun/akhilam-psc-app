import { create } from 'zustand';

export type ActivityDailySummary = {
  date: string;
  timezone: string;
  active_usage_seconds: number;
  active_usage_minutes: number;
  daily_goal_minutes: number;
  completion_pct: number;
  remaining_minutes: number;
  current_streak_days: number;
  longest_streak_days: number;
  sessions_today: number;
  streak_threshold_seconds?: number;
};

type ActivityState = {
  activeUsageSeconds: number;
  activeUsageMinutes: number;
  dailyGoalMinutes: number;
  completionPct: number;
  remainingMinutes: number;
  currentStreakDays: number;
  longestStreakDays: number;
  sessionActive: boolean;
  lastSyncedAt: string | null;
  applySummary: (summary: ActivityDailySummary) => void;
  setSessionActive: (active: boolean) => void;
  reset: () => void;
};

export const useActivityStore = create<ActivityState>((set) => ({
  activeUsageSeconds: 0,
  activeUsageMinutes: 0,
  dailyGoalMinutes: 30,
  completionPct: 0,
  remainingMinutes: 30,
  currentStreakDays: 0,
  longestStreakDays: 0,
  sessionActive: false,
  lastSyncedAt: null,
  applySummary: (summary) =>
    set({
      activeUsageSeconds: summary.active_usage_seconds,
      activeUsageMinutes: summary.active_usage_minutes,
      dailyGoalMinutes: summary.daily_goal_minutes,
      completionPct: summary.completion_pct,
      remainingMinutes: summary.remaining_minutes,
      currentStreakDays: summary.current_streak_days,
      longestStreakDays: summary.longest_streak_days,
      lastSyncedAt: new Date().toISOString(),
    }),
  setSessionActive: (sessionActive) => set({ sessionActive }),
  reset: () =>
    set({
      activeUsageSeconds: 0,
      activeUsageMinutes: 0,
      dailyGoalMinutes: 30,
      completionPct: 0,
      remainingMinutes: 30,
      currentStreakDays: 0,
      longestStreakDays: 0,
      sessionActive: false,
      lastSyncedAt: null,
    }),
}));
