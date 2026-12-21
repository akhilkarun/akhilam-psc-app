import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Award, Trophy } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityLeaderboardEntry, communityApiService } from './services/communityApiService';

export function TopContributorsScreen() {
  const { colors, spacing } = useAppTheme();
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'all'>('weekly');
  const [type, setType] = useState<'contributors' | 'battles'>('contributors');
  const [entries, setEntries] = useState<CommunityLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await communityApiService.fetchLeaderboard({ period, type });
      setEntries(res.entries);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load leaderboard.');
    } finally {
      setLoading(false);
    }
  }, [period, type]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const header = <AppHeader title="Community Leaderboard" subtitle="Real backend-calculated rankings" showBack />;

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1, paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      >
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['contributors', 'battles'] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[
                styles.pill,
                { backgroundColor: type === t ? '#17105F' : colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={{ color: type === t ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '800' }}>
                {t === 'contributors' ? 'Top Contributors' : 'Quiz Battles'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['weekly', 'monthly', 'all'] as const).map((p) => (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              style={[
                styles.pill,
                { backgroundColor: period === p ? '#109CB0' : colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={{ color: period === p ? '#FFFFFF' : colors.text, fontSize: 11.5, fontWeight: '700' }}>
                {p === 'all' ? 'All Time' : p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading && entries.length === 0 ? (
          <LoadingState message="Calculating rankings..." />
        ) : error && entries.length === 0 ? (
          <ErrorState title="Leaderboard Unavailable" message={error} onRetry={load} />
        ) : entries.length === 0 ? (
          <EmptyState title="No rankings yet" description="Participate in doubts or quiz battles to earn points." />
        ) : (
          entries.map((e) => (
            <Card key={e.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[styles.rankCircle, { backgroundColor: e.rank <= 3 ? '#FF8200' : '#17105F' }]}>
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>#{e.rank}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{e.name}</Text>
                <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                  {type === 'contributors'
                    ? `${e.answers_count ?? 0} answers · ${e.accepted_count ?? 0} accepted · ${e.verified_count ?? 0} verified`
                    : `${e.battles_played ?? 0} battles · ${e.total_correct ?? 0} correct`}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {e.rank === 1 ? <Trophy size={15} color="#FF8200" /> : <Award size={15} color="#109CB0" />}
                <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '900' }}>{e.points}</Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: 99, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 7 },
  rankCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
