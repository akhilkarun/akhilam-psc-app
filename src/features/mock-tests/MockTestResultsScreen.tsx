import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type MockAttemptResult, mockExamApiService } from './services/mockExamApiService';

export function MockTestResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ attemptId?: string }>();
  const { colors, spacing } = useAppTheme();

  const [result, setResult] = useState<MockAttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadResult = useCallback(async () => {
    if (!params.attemptId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await mockExamApiService.fetchResult(params.attemptId);
      setResult(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load mock test result.');
    } finally {
      setLoading(false);
    }
  }, [params.attemptId]);

  useEffect(() => {
    loadResult().catch(() => undefined);
  }, [loadResult]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading scorecard..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Result Unavailable" message={error} onRetry={loadResult} />
      </View>
    );
  }

  if (!result) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <EmptyState
          title="No result selected"
          description="Complete a mock exam or choose one from your history to view results."
          actionLabel="View History"
          onAction={() => router.push(screenHref('G23'))}
        />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ backgroundColor: colors.primary, borderWidth: 0, alignItems: 'center' }}>
        <Text style={{ color: colors.onPrimaryMuted, fontSize: 9, fontWeight: '900' }}>NET SCORE</Text>
        <Text style={{ color: colors.onPrimary, fontSize: 28, fontWeight: '900', marginTop: 4 }}>
          {result.net_score.toFixed(2)}
        </Text>
        <Text style={{ color: '#FCD34D', fontSize: 11, fontWeight: '800', marginTop: 6 }}>
          {result.rank_position ? `Rank #${result.rank_position}` : 'Evaluated'}
          {result.percentile !== null ? ` • ${result.percentile.toFixed(1)} percentile` : ''}
          {` • ${result.accuracy_pct.toFixed(1)}% accuracy`}
        </Text>
      </Card>

      <Card style={{ gap: 6 }}>
        <SectionTitle>Attempt Breakdown</SectionTitle>
        <Text style={{ color: colors.text, fontSize: 12 }}>
          Correct: {result.correct_count} • Wrong: {result.wrong_count} • Skipped: {result.skipped_count}
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 11 }}>
          Raw Score: {result.raw_score.toFixed(2)} • Negative Deducted: {result.negative_deducted.toFixed(2)}
        </Text>
      </Card>

      {result.section_breakdown.length > 0 ? (
        <Card>
          <SectionTitle>Section Performance</SectionTitle>
          {result.section_breakdown.map((item, idx) => (
            <View
              key={item.section ?? item.name ?? String(idx)}
              style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}
            >
              <Text style={{ color: colors.text, fontSize: 11 }}>{item.section ?? item.name ?? `Section ${idx + 1}`}</Text>
              <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '900' }}>
                {item.accuracy_pct !== undefined ? `${item.accuracy_pct}%` : item.score ?? ''}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Mock History"
          onPress={() => router.push(screenHref('G23'))}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="New Mock"
          variant="secondary"
          onPress={() => router.push(screenHref('G1'))}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
