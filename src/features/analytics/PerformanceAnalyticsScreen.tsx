import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, SectionTitle } from '../../components/ui/AppPrimitives';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { dashboardApiService, type DashboardPayload } from '../dashboard/services/dashboardApiService';
import { mockExamApiService, type MockAttemptHistoryItem } from '../mock-tests/services/mockExamApiService';

export function PerformanceAnalyticsScreen() {
  const { colors, spacing } = useAppTheme();
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [attempts, setAttempts] = useState<MockAttemptHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dash, hist] = await Promise.all([
        dashboardApiService.fetchDashboard(),
        mockExamApiService.fetchHistory().catch(() => [] as MockAttemptHistoryItem[]),
      ]);
      setDashboard(dash);
      setAttempts(hist);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load performance analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics().catch(() => undefined);
  }, [loadAnalytics]);

  if (loading && !dashboard) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading analytics..." />
      </View>
    );
  }

  if (error && !dashboard) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Analytics Unavailable" message={error} onRetry={loadAnalytics} />
      </View>
    );
  }

  const accuracy = Math.round(dashboard?.stats.accuracy_pct ?? 0);
  const scoreTrend = attempts
    .filter((a) => a.result !== null)
    .slice(0, 5)
    .reverse()
    .map((a) => a.result?.net_score.toFixed(1))
    .join(' → ');

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadAnalytics} />}
    >
      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <SectionTitle>Overall Accuracy</SectionTitle>
          <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 4 }}>
            {dashboard?.stats.questions_attempted ?? 0} questions attempted • {attempts.length} mock attempts
          </Text>
        </View>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            borderWidth: 5,
            borderColor: colors.emerald,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.emerald, fontWeight: '900', fontSize: 16 }}>{accuracy}%</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Card style={{ flex: 1 }}>
          <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '900' }}>Mock Score Trend</Text>
          <Text style={{ color: colors.text, fontSize: 11, marginTop: 6 }}>
            {scoreTrend || 'No evaluated mocks yet'}
          </Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '900' }}>Study Today</Text>
          <Text style={{ color: colors.text, fontSize: 11, marginTop: 6 }}>
            {dashboard?.stats.studied_today_minutes ?? 0} mins • {dashboard?.stats.streak_days ?? 0}d streak
          </Text>
        </Card>
      </View>
    </ScrollView>
  );
}
