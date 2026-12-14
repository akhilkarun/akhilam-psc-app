import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { ChevronRight, Trophy } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type MockAttemptHistoryItem, mockExamApiService } from './services/mockExamApiService';

export function MockTestHistoryScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [attempts, setAttempts] = useState<MockAttemptHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await mockExamApiService.fetchHistory();
      setAttempts(list);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load mock test history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory().catch(() => undefined);
  }, [loadHistory]);

  if (loading && attempts.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading mock test history..." />
      </View>
    );
  }

  if (error && attempts.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="History Unavailable" message={error} onRetry={loadHistory} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadHistory} />}
    >
      {attempts.length === 0 ? (
        <EmptyState
          title="No mock attempts yet"
          description="Take a mock exam to see your scores and rank history here."
          actionLabel="Browse Mock Exams"
          onAction={() => router.push(screenHref('G1'))}
        />
      ) : (
        attempts.map((attempt) => {
          const title =
            (language === 'ml'
              ? attempt.mock_exam?.title_ml || attempt.mock_exam?.title_en
              : attempt.mock_exam?.title_en || attempt.mock_exam?.title_ml) ?? 'Mock Exam';
          return (
            <Pressable
              key={attempt.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/G14', params: { attemptId: attempt.id } } as Href)}
            >
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
                <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: colors.infoBg, alignItems: 'center', justifyContent: 'center' }}>
                  <Trophy size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>
                    {attempt.status.toUpperCase()} • {attempt.started_at.slice(0, 10)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '900' }}>
                    {attempt.result ? attempt.result.net_score.toFixed(2) : '—'}
                  </Text>
                  <Text style={{ color: colors.secondary, fontSize: 9, fontWeight: '700' }}>SCORE</Text>
                </View>
                <ChevronRight size={16} color={colors.secondary} />
              </Card>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}
