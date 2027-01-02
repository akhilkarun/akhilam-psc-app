import { useActivityStore } from '../../stores/activityStore';

describe('useActivityStore', () => {
  beforeEach(() => {
    useActivityStore.getState().reset();
  });

  it('applies authoritative daily summary values accurately', () => {
    useActivityStore.getState().applySummary({
      date: '2027-01-01',
      timezone: 'Asia/Kolkata',
      active_usage_seconds: 3900,
      active_usage_minutes: 65,
      daily_goal_minutes: 180,
      completion_pct: 36,
      remaining_minutes: 115,
      current_streak_days: 7,
      longest_streak_days: 14,
      sessions_today: 3,
      streak_threshold_seconds: 300,
    });

    const state = useActivityStore.getState();
    expect(state.activeUsageMinutes).toBe(65);
    expect(state.dailyGoalMinutes).toBe(180);
    expect(state.completionPct).toBe(36);
    expect(state.remainingMinutes).toBe(115);
    expect(state.currentStreakDays).toBe(7);
    expect(state.longestStreakDays).toBe(14);
    expect(state.lastSyncedAt).not.toBeNull();
  });

  it('tracks live session active state and resets cleanly on logout', () => {
    useActivityStore.getState().setSessionActive(true);
    expect(useActivityStore.getState().sessionActive).toBe(true);

    useActivityStore.getState().reset();
    expect(useActivityStore.getState().sessionActive).toBe(false);
    expect(useActivityStore.getState().activeUsageMinutes).toBe(0);
    expect(useActivityStore.getState().currentStreakDays).toBe(0);
  });
});
