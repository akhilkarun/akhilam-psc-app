import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  type CommunityBattleItem,
  type CommunityPollItem,
  type CommunityThreadItem,
  communityApiService,
} from './services/communityApiService';

export function CommunityEngagementScreen({ communityId }: { communityId: string }) {
  const { colors, radius, spacing } = useAppTheme();
  const { language, t } = useTranslation();
  const [tab, setTab] = useState<'discussions' | 'polls' | 'battles'>('discussions');
  const [posts, setPosts] = useState<CommunityThreadItem[]>([]);
  const [polls, setPolls] = useState<CommunityPollItem[]>([]);
  const [battles, setBattles] = useState<CommunityBattleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptionsText, setPollOptionsText] = useState('');
  const [battleTitle, setBattleTitle] = useState('');

  // Active battle state
  const [activeBattle, setActiveBattle] = useState<{
    battleId: string;
    questions: Array<{ position: number; question_id: string; translations: Record<string, { body?: string }>; options: Array<{ key: string; texts: Record<string, string> }> }>;
  } | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [leaderboard, setLeaderboard] = useState<Array<{ rank: number; name: string; score: number }> | null>(null);

  const load = useCallback(async () => {
    if (!communityId) return;
    setLoading(true);
    setError(null);
    try {
      const [p, pl, b] = await Promise.all([
        communityApiService.fetchPosts(communityId),
        communityApiService.fetchPolls(communityId),
        communityApiService.fetchBattles(communityId),
      ]);
      setPosts(p);
      setPolls(pl);
      setBattles(b);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load community activities.');
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const handleCreatePost = async () => {
    if (newTitle.trim().length < 3 || newBody.trim().length < 3) {
      Alert.alert('Validation', 'Please enter a title and description (at least 3 characters).');
      return;
    }
    try {
      await communityApiService.createPost(communityId, { title: newTitle.trim(), body: newBody.trim() });
      setNewTitle('');
      setNewBody('');
      await load();
    } catch (err) {
      Alert.alert('Unable to Post', (err as ApiError).message || 'Could not create discussion.');
    }
  };

  const handleCreatePoll = async () => {
    const options = pollOptionsText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (pollQuestion.trim().length < 4 || options.length < 2) {
      Alert.alert('Validation', 'Enter a poll question and at least 2 options (comma or newline separated).');
      return;
    }
    try {
      await communityApiService.createPoll(communityId, { question: pollQuestion.trim(), options: options.slice(0, 6) });
      setPollQuestion('');
      setPollOptionsText('');
      await load();
    } catch (err) {
      Alert.alert('Unable to Create Poll', (err as ApiError).message || 'Could not create poll.');
    }
  };

  const handleCreateBattle = async () => {
    const title = battleTitle.trim() || '5-Question Rapid Battle';
    try {
      await communityApiService.createBattle(communityId, { title, question_count: 5 });
      setBattleTitle('');
      await load();
    } catch (err) {
      Alert.alert('Unable to Create Battle', (err as ApiError).message || 'Could not create quiz battle.');
    }
  };

  const handleStartBattle = async (battleId: string) => {
    try {
      const started = await communityApiService.startBattle(battleId);
      setActiveBattle({ battleId: started.battle_id, questions: started.questions });
      setQIdx(0);
      setLeaderboard(null);
    } catch (err) {
      Alert.alert('Battle Unavailable', (err as ApiError).message || 'Could not start battle.');
    }
  };

  const handleAnswerBattle = async (key: string) => {
    if (!activeBattle) return;
    const q = activeBattle.questions[qIdx];
    await communityApiService.submitBattleAnswer(activeBattle.battleId, { question_id: q.question_id, selected_key: key, time_spent_ms: 2000 });
    if (qIdx + 1 < activeBattle.questions.length) {
      setQIdx(qIdx + 1);
    } else {
      const lb = await communityApiService.fetchBattleLeaderboard(activeBattle.battleId);
      setLeaderboard(lb.leaderboard);
      setActiveBattle(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader title={t('community.pollsBattles')} subtitle={t('community.discussions')} showBack right={<LanguageToggle />} />

      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: spacing.md, paddingTop: spacing.sm }}>
        {(['discussions', 'polls', 'battles'] as const).map((item) => {
          const active = tab === item;
          return (
            <Pressable
              key={item}
              onPress={() => setTab(item)}
              style={[styles.tabBtn, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}
            >
              <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '800' }}>
                {item.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading && posts.length === 0 && polls.length === 0 && battles.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading group activities..." />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unavailable" message={error} onRetry={load} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        >
          {tab === 'discussions' ? (
            <>
              <Card style={{ gap: 8 }}>
                <TextInput value={newTitle} onChangeText={setNewTitle} placeholder="Discussion title..." placeholderTextColor={colors.secondary} style={[styles.input, { borderColor: colors.border, color: colors.text, borderRadius: radius.md }]} />
                <TextInput value={newBody} onChangeText={setNewBody} placeholder="Write your question or notes..." placeholderTextColor={colors.secondary} style={[styles.input, { borderColor: colors.border, color: colors.text, borderRadius: radius.md }]} />
                <PrimaryButton label="Post Discussion" onPress={() => void handleCreatePost()} />
              </Card>
              {posts.length === 0 ? <EmptyState title="No posts yet" description="Start the first discussion." /> : posts.map((p) => (
                <Card key={p.id} style={{ gap: 6 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{p.title}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 12 }}>{p.body}</Text>
                  <Pressable onPress={() => communityApiService.toggleLike(p.id).then(() => load())}>
                    <Text style={{ color: p.liked ? colors.primary : colors.secondary, fontSize: 11, fontWeight: '800' }}>
                      👍 {p.like_count ?? 0} Likes • {p.reply_count ?? 0} Replies
                    </Text>
                  </Pressable>
                </Card>
              ))}
            </>
          ) : null}

          {tab === 'polls' ? (
            <>
              <Card style={{ gap: 8 }}>
                <TextInput value={pollQuestion} onChangeText={setPollQuestion} placeholder="Ask a poll question..." placeholderTextColor={colors.secondary} style={[styles.input, { borderColor: colors.border, color: colors.text, borderRadius: radius.md }]} />
                <TextInput value={pollOptionsText} onChangeText={setPollOptionsText} placeholder="Options (comma or newline separated, min 2)..." placeholderTextColor={colors.secondary} multiline style={[styles.input, { borderColor: colors.border, color: colors.text, borderRadius: radius.md, minHeight: 56 }]} />
                <PrimaryButton label="Create Poll" onPress={() => void handleCreatePoll()} />
              </Card>
              {polls.length === 0 ? <EmptyState title="No polls yet" description="Create a quick group poll." /> : polls.map((poll) => (
                <Card key={poll.id} style={{ gap: 8 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{poll.question}</Text>
                  {poll.options.map((opt) => (
                    <Pressable
                      key={opt.id}
                      onPress={() => communityApiService.votePoll(poll.id, opt.id).then(() => load())}
                      style={[styles.pollOpt, { borderColor: opt.voted ? colors.primary : colors.border, backgroundColor: opt.voted ? colors.infoBg : colors.surface }]}
                    >
                      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{opt.label}</Text>
                      <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>{opt.pct}%</Text>
                    </Pressable>
                  ))}
                </Card>
              ))}
            </>
          ) : null}

          {tab === 'battles' ? (
            <>
              {activeBattle ? (
                <Card style={{ gap: 10 }}>
                  <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '900' }}>
                    QUESTION {qIdx + 1} / {activeBattle.questions.length}
                  </Text>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                    {activeBattle.questions[qIdx].translations[language]?.body || activeBattle.questions[qIdx].translations.en?.body || 'Question'}
                  </Text>
                  {activeBattle.questions[qIdx].options.map((o) => (
                    <Pressable key={o.key} onPress={() => void handleAnswerBattle(o.key)} style={[styles.pollOpt, { borderColor: colors.border }]}>
                      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                        {o.key}. {o.texts[language] || o.texts.en || o.key}
                      </Text>
                    </Pressable>
                  ))}
                </Card>
              ) : leaderboard ? (
                <Card style={{ gap: 8 }}>
                  <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '900' }}>Battle Leaderboard</Text>
                  {leaderboard.map((row) => (
                    <View key={`${row.rank}-${row.name}`} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>#{row.rank} {row.name}</Text>
                      <Text style={{ color: colors.emerald, fontSize: 12, fontWeight: '900' }}>{row.score} pts</Text>
                    </View>
                  ))}
                </Card>
              ) : null}

              <Card style={{ gap: 8 }}>
                <TextInput value={battleTitle} onChangeText={setBattleTitle} placeholder="Quiz battle title..." placeholderTextColor={colors.secondary} style={[styles.input, { borderColor: colors.border, color: colors.text, borderRadius: radius.md }]} />
                <PrimaryButton label="Create 5-Q Quiz Battle" variant="secondary" onPress={() => void handleCreateBattle()} />
              </Card>

              {battles.length === 0 ? <EmptyState title="No quiz battles" description="Create a rapid quiz battle for your group." /> : battles.map((b) => (
                <Card key={b.id} style={{ gap: 6 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{b.title}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{b.question_count} Qs • {b.participants_count} players</Text>
                  <PrimaryButton label="Join & Play Battle" onPress={() => void handleStartBattle(b.id)} />
                </Card>
              ))}
            </>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  input: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12 },
  pollOpt: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: 10 },
});
