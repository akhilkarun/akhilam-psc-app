import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, Swords, Trophy } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  type BattleHistoryItem,
  type GlobalBattleListItem,
  communityApiService,
} from './services/communityApiService';

export function QuizBattlesScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  const [battles, setBattles] = useState<GlobalBattleListItem[]>([]);
  const [history, setHistory] = useState<BattleHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'1v1' | 'topic' | 'exam'>('1v1');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [matching, setMatching] = useState(false);
  const matchingRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await communityApiService.fetchGlobalBattles();
      setBattles(data.battles);
      setHistory(data.history);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load quiz battles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const handleMatchmake = async () => {
    if (matchingRef.current || matching) return;
    matchingRef.current = true;
    setMatching(true);
    setError(null);
    try {
      const res = await communityApiService.matchmakeBattle({ mode, difficulty, question_count: 5 });
      router.push(`/community/battles/${res.battle_id}` as Href);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to start matchmaking.');
    } finally {
      setMatching(false);
      matchingRef.current = false;
    }
  };

  const handleJoinBattle = async (battleId: string) => {
    try {
      await communityApiService.joinBattle(battleId);
      router.push(`/community/battles/${battleId}` as Href);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to join battle.');
    }
  };

  const header = <AppHeader title="Quiz Battles" subtitle="1v1 & Topic Challenges" showBack />;

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 14, flexGrow: 1, paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      >
        <LinearGradient colors={['#17105F', '#251B8C']} style={styles.hero}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Swords size={20} color="#FF8200" />
            <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '900' }}>Server-Verified Quiz Arena</Text>
          </View>
          <Text style={{ color: '#D5E5FF', fontSize: 12.5 }}>
            Match with peers on real PSC questions. Answers and scores are validated by the server.
          </Text>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['1v1', 'topic', 'exam'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                style={[styles.modePill, { backgroundColor: mode === m ? '#FF8200' : 'rgba(255,255,255,0.16)' }]}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' }}>{m.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['easy', 'medium', 'hard'] as const).map((d) => (
              <Pressable
                key={d}
                onPress={() => setDifficulty(d)}
                style={[styles.modePill, { backgroundColor: difficulty === d ? '#109CB0' : 'rgba(255,255,255,0.12)' }]}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <PrimaryButton
            label={matching ? 'Finding Match...' : 'Find Match & Enter Arena →'}
            loading={matching}
            onPress={handleMatchmake}
          />
        </LinearGradient>

        {error ? <ErrorState title="Battle Error" message={error} onRetry={load} /> : null}

        <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>Open Lobbies & Active Battles</Text>
        {loading && battles.length === 0 ? (
          <LoadingState message="Loading battles..." />
        ) : battles.length === 0 ? (
          <EmptyState title="No open battles" description="Tap Find Match above to create a new battle lobby." />
        ) : (
          battles.map((b) => (
            <Card key={b.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: '#109CB0', fontSize: 10.5, fontWeight: '800' }}>
                  {b.mode.toUpperCase()} · {b.question_count} Qs · {b.duration_sec}s
                </Text>
                <Text style={{ color: b.status === 'lobby' ? colors.emerald : '#D97706', fontSize: 10.5, fontWeight: '800' }}>
                  {b.status.toUpperCase()}
                </Text>
              </View>
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{b.title}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                  {b.participants_count} joined {b.creator_name ? `· by ${b.creator_name}` : ''}
                </Text>
                <Pressable
                  onPress={() =>
                    b.status === 'completed'
                      ? router.push(`/community/battles/${b.id}` as Href)
                      : handleJoinBattle(b.id)
                  }
                  style={styles.joinBtn}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' }}>
                    {b.status === 'completed' ? 'Results' : 'Join →'}
                  </Text>
                </Pressable>
              </View>
            </Card>
          ))
        )}

        {history.length > 0 ? (
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>Your Battle History</Text>
            {history.map((h) => (
              <Pressable key={h.battle_id} onPress={() => router.push(`/community/battles/${h.battle_id}` as Href)}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ gap: 2 }}>
                    <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '800' }}>{h.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Clock size={11} color={colors.secondary} />
                      <Text style={{ color: colors.secondary, fontSize: 11 }}>
                        {h.correct_count}/{h.question_count} correct · {Math.round(h.time_taken_ms / 1000)}s
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Trophy size={14} color="#FF8200" />
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '900' }}>{h.score} pts</Text>
                  </View>
                </Card>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 18, padding: 16, gap: 12 },
  modePill: { borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  joinBtn: { backgroundColor: '#17105F', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
});
