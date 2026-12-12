import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { dashboardApiService, type DashboardPayload } from '../dashboard/services/dashboardApiService';

export function StudyPlannerScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPlan = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dashboardApiService.fetchDashboard();
      setDashboard(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load study plan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlan().catch(() => undefined);
  }, [loadPlan]);

  if (loading && !dashboard) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading study plan..." />
      </View>
    );
  }

  if (error && !dashboard) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Study Plan Unavailable" message={error} onRetry={loadPlan} />
      </View>
    );
  }

  const dailyGoal = dashboard?.stats.daily_goal_minutes ?? 30;
  const studiedToday = dashboard?.stats.studied_today_minutes ?? 0;
  const streakDays = dashboard?.stats.streak_days ?? 0;
  const continueItems = dashboard?.continue_learning ?? [];

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadPlan} />}
    >
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <SectionTitle>Daily Study Goal</SectionTitle>
          <Pressable accessibilityRole="button" onPress={() => router.push('/onboarding/goals' as Href)}>
            <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>Edit Goal</Text>
          </Pressable>
        </View>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>
          {studiedToday} / {dailyGoal} mins today
        </Text>
        <Text style={{ color: colors.saffron, fontSize: 12, fontWeight: '800' }}>
          🔥 Current Streak: {streakDays} {streakDays === 1 ? 'day' : 'days'}
        </Text>
        <PrimaryButton label="Start Focus Session" onPress={() => router.push(screenHref('H5'))} />
      </Card>

      <Card style={{ gap: 8 }}>
        <SectionTitle>Recommended Study Items</SectionTitle>
        {dashboard?.daily_quiz?.available ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(screenHref('G1'))}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: 10,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
              ▶ Daily Quiz: {dashboard.daily_quiz.title || 'Today’s Quiz'}
            </Text>
          </Pressable>
        ) : null}

        {continueItems.length === 0 && !dashboard?.daily_quiz?.available ? (
          <EmptyState
            title="No scheduled tasks"
            description="Start practicing topics or mock exams to build your study momentum."
            actionLabel="Open Question Bank"
            onAction={() => router.push(screenHref('F1'))}
          />
        ) : (
          continueItems.map((item, idx) => (
            <Pressable
              key={item.id ?? `${item.title}-${idx}`}
              accessibilityRole="button"
              onPress={() => router.push(screenHref('F1'))}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: 10,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>▶ {item.title}</Text>
              {item.subtitle ? (
                <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 2 }}>{item.subtitle}</Text>
              ) : null}
            </Pressable>
          ))
        )}
      </Card>
    </ScrollView>
  );
}
