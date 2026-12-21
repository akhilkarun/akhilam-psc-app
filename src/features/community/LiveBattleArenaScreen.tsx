import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Clock, Trophy } from 'lucide-react-native';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  type BattleCompletionResult,
  communityApiService,
} from './services/communityApiService';

type BattleQuestion = {
  position: number;
  question_id: string;
  translations: Record<string, { body?: string }>;
  options: Array<{ key: string; texts: Record<string, string> }>;
};

export function LiveBattleArenaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [questions, setQuestions] = useState<BattleQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(150);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ selectedKey: string; isCorrect: boolean; correctKey: string } | null>(null);
  const [result, setResult] = useState<BattleCompletionResult | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  const submittedIdsRef = useRef<Set<string>>(new Set());

  const finishBattle = useCallback(async () => {
    if (!id) return;
    try {
      const res = await communityApiService.completeBattle(id);
      setResult(res);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to finalize battle.');
    }
  }, [id]);

  const startOrLoad = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const started = await communityApiService.startBattle(id);
      setQuestions(started.questions);
      setRemainingSec(started.duration_sec || 150);
      questionStartRef.current = Date.now();
    } catch (err) {
      setError((err as ApiError).message || 'Unable to enter battle arena.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    startOrLoad().catch(() => undefined);
  }, [startOrLoad]);

  useEffect(() => {
    if (loading || result || questions.length === 0) return undefined;
    const timer = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishBattle().catch(() => undefined);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [finishBattle, loading, questions.length, result]);

  const handleAnswer = async (key: string) => {
    if (!id || submitting || feedback) return;
    const q = questions[currentIndex];
    if (!q || submittedIdsRef.current.has(q.question_id)) return;

    submittedIdsRef.current.add(q.question_id);
    setSubmitting(true);
    try {
      const timeSpent = Math.max(0, Date.now() - questionStartRef.current);
      const res = await communityApiService.submitBattleAnswer(id, {
        question_id: q.question_id,
        selected_key: key,
        time_spent_ms: timeSpent,
      });
      setFeedback({ selectedKey: key, isCorrect: res.is_correct, correctKey: res.correct_key });
    } catch (err) {
      submittedIdsRef.current.delete(q.question_id);
      setError((err as ApiError).message || 'Failed to submit answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      finishBattle().catch(() => undefined);
      return;
    }
    setFeedback(null);
    setCurrentIndex((i) => i + 1);
    questionStartRef.current = Date.now();
  };

  const header = <AppHeader title="Live Battle Arena" subtitle="Server-Authoritative Quiz" showBack />;

  if (loading) {
    return (
      <AppShell currentScreen="C1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Preparing battle questions..." />
        </View>
      </AppShell>
    );
  }

  if (error && !result && questions.length === 0) {
    return (
      <AppShell currentScreen="C1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Battle Unavailable" message={error} onRetry={startOrLoad} />
        </View>
      </AppShell>
    );
  }

  if (result) {
    return (
      <AppShell currentScreen="C1" hideNav header={header}>
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 14 }}>
          <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}>
            <Trophy size={36} color="#FF8200" />
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '900' }}>
              {result.is_draw ? 'Match Draw!' : 'Battle Completed!'}
            </Text>
            <Text style={{ color: colors.secondary, fontSize: 12.5 }}>
              Status: {result.status.toUpperCase()}
            </Text>
          </Card>

          <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>Scoreboard</Text>
          {result.leaderboard.map((row) => (
            <Card key={row.user_id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                  #{row.rank} {row.name}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                  {row.correct_count} correct · {Math.round(row.time_taken_ms / 1000)}s
                </Text>
              </View>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '900' }}>{row.score} pts</Text>
            </Card>
          ))}

          <PrimaryButton label="Back to Quiz Battles" onPress={() => router.back()} />
        </ScrollView>
      </AppShell>
    );
  }

  const q = questions[currentIndex];
  const prompt = q?.translations[language]?.body ?? q?.translations.en?.body ?? q?.translations.ml?.body ?? 'Question';

  return (
    <AppShell currentScreen="C1" hideNav header={header}>
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '900' }}>
            Question {currentIndex + 1} of {questions.length}
          </Text>
          <View style={[styles.timerPill, { backgroundColor: colors.warningBg }]}>
            <Clock size={13} color="#FF8200" />
            <Text style={{ color: '#FF8200', fontSize: 12.5, fontWeight: '900' }}>{remainingSec}s</Text>
          </View>
        </View>

        {error ? (
          <Card style={{ borderColor: colors.crimson, borderWidth: 1, padding: 12 }}>
            <Text style={{ color: colors.crimson, fontSize: 12.5, fontWeight: '700' }}>{error}</Text>
          </Card>
        ) : null}

        <Card style={{ gap: 14 }}>
          <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '800', lineHeight: 22 }}>{prompt}</Text>

          <View style={{ gap: 10 }}>
            {q?.options.map((opt) => {
              const label = opt.texts[language] ?? opt.texts.en ?? opt.texts.ml ?? opt.key;
              const isSelected = feedback?.selectedKey === opt.key;
              const isCorrectOpt = feedback?.correctKey === opt.key;
              const borderColor = feedback
                ? isCorrectOpt
                  ? colors.emerald
                  : isSelected
                    ? colors.crimson
                    : colors.border
                : colors.border;

              return (
                <Pressable
                  key={opt.key}
                  disabled={Boolean(feedback) || submitting}
                  onPress={() => handleAnswer(opt.key)}
                  style={[styles.optionBtn, { borderColor, backgroundColor: colors.canvas }]}
                >
                  <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '900' }}>{opt.key}.</Text>
                  <Text style={{ flex: 1, color: colors.text, fontSize: 13.5, fontWeight: '600' }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {feedback ? (
          <PrimaryButton
            label={currentIndex + 1 >= questions.length ? 'Finish & View Results →' : 'Next Question →'}
            onPress={handleNext}
          />
        ) : null}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  timerPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  optionBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 12, padding: 14 },
});
