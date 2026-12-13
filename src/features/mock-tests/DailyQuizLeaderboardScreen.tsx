import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  dailyQuizApiService,
  type DailyQuizLeaderboardEntry,
} from './services/dailyQuizApiService';

export function DailyQuizLeaderboardScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ quizId?: string }>();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [entries, setEntries] = useState<DailyQuizLeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let targetQuizId = params.quizId;
      if (!targetQuizId) {
        const today = await dailyQuizApiService.fetchToday();
        targetQuizId = today.quiz?.id;
      }
      if (!targetQuizId) {
        setEntries([]);
        return;
      }
      const res = await dailyQuizApiService.fetchLeaderboard(targetQuizId);
      setMyRank(res.myRank ?? null);
      setEntries(res.entries);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load leaderboard.');
    } finally {
      setLoading(false);
    }
  }, [params.quizId]);

  useEffect(() => {
    loadLeaderboard().catch(() => undefined);
  }, [loadLeaderboard]);

  const header = (
    <AppHeader
      title={language === 'ml' ? 'റാങ്ക് പട്ടിക' : 'Daily Quiz Leaderboard'}
      subtitle="Ranks & Scores"
      onBack={() => router.back()}
      right={<LanguageToggle />}
    />
  );

  if (loading && entries.length === 0) {
    return (
      <AppShell currentScreen="G1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading leaderboard..." />
        </View>
      </AppShell>
    );
  }

  if (error && entries.length === 0) {
    return (
      <AppShell currentScreen="G1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Leaderboard Unavailable" message={error} onRetry={loadLeaderboard} />
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell currentScreen="G1" hideNav header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadLeaderboard} />}
      >
        {myRank ? (
          <Card style={{ backgroundColor: '#17105F', borderWidth: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: '#08B9C6', fontSize: 10, fontWeight: '900' }}>YOUR RANK TODAY</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: 2 }}>
                #{myRank}
              </Text>
            </View>
          </Card>
        ) : null}

        {entries.length === 0 ? (
          <EmptyState
            title="No leaderboard entries yet"
            description="Complete today’s daily quiz to appear on the leaderboard."
            actionLabel="Refresh"
            onAction={loadLeaderboard}
          />
        ) : (
          entries.map((entry, idx) => (
            <Card
              key={`${entry.rank}-${idx}`}
              style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', flex: 1 }}>
                #{entry.rank} {entry.user_name ?? entry.name ?? 'Student'}
                {entry.district ? ` (${entry.district})` : ''}
              </Text>
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '900' }}>
                {Number(entry.score).toFixed(1)} • {Math.round(entry.time_taken_ms / 1000)}s
              </Text>
            </Card>
          ))
        )}
      </ScrollView>
    </AppShell>
  );
}
