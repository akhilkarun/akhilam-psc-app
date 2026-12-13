import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Pressable, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { AppShell } from '../../layouts/AppShell';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  dailyQuizApiService,
  type DailyQuizSubmitResult,
  type DailyQuizToday,
} from './services/dailyQuizApiService';

export function DailyQuizScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [data, setData] = useState<DailyQuizToday | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<DailyQuizSubmitResult | null>(null);
  const submittingRef = useRef(false);
  const deadlineMsRef = useRef<number>(0);
  const startedAtMsRef = useRef<number>(Date.now());

  const loadQuiz = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSubmitError(null);
    try {
      const today = await dailyQuizApiService.fetchToday();
      setData(today);
      setIndex(0);
      setAnswers({});
      setResult(null);
      if (today.available && today.quiz && !today.quiz.already_attempted) {
        const dur = Math.max(60, today.quiz.duration_sec || 600);
        startedAtMsRef.current = Date.now();
        deadlineMsRef.current = startedAtMsRef.current + dur * 1000;
        setSecondsLeft(dur);
      }
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load today’s daily quiz.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuiz().catch(() => undefined);
  }, [loadQuiz]);

  const quiz = data?.quiz ?? null;
  const questions = quiz?.questions ?? [];

  const handleSubmit = useCallback(async () => {
    if (!quiz || submittingRef.current || submitting || result || quiz.already_attempted) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const elapsedMs = Math.max(1000, Date.now() - startedAtMsRef.current);
      const formatted = questions.map((q) => ({
        question_id: q.question_id,
        selected_key: answers[q.question_id] ?? null,
        time_spent_ms: 0,
      }));
      const res = await dailyQuizApiService.submit(quiz.id, {
        time_taken_ms: elapsedMs,
        answers: formatted,
      });
      setResult(res);
    } catch (err) {
      setSubmitError((err as ApiError).message || 'Unable to submit daily quiz.');
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  }, [answers, questions, quiz, result, submitting]);

  useEffect(() => {
    if (!quiz || quiz.already_attempted || result || deadlineMsRef.current === 0) return;

    const syncTimer = () => {
      const remaining = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !submittingRef.current) {
        handleSubmit().catch(() => undefined);
      }
    };

    const interval = setInterval(syncTimer, 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncTimer();
    });

    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [handleSubmit, quiz, result]);

  const confirmLeaveQuiz = useCallback(() => {
    if (quiz && !result && !submitting) {
      Alert.alert(
        'Leave Daily Quiz?',
        'Your current quiz progress will be lost if you leave before submitting.',
        [
          { text: 'Stay', style: 'cancel' },
          {
            text: 'Leave',
            style: 'destructive',
            onPress: () => {
              if (router.canGoBack()) router.back();
              else router.replace('/C1' as Href);
            },
          },
        ],
      );
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/C1' as Href);
  }, [quiz, result, router, submitting]);

  useHardwareBack(() => {
    if (quiz && !result && !submitting) {
      confirmLeaveQuiz();
      return true;
    }
    return false;
  }, Boolean(quiz && !result && !submitting));

  const header = (
    <AppHeader
      title={language === 'ml' ? 'ഇന്നത്തെ ഡെയ്‌ലി ക്വിസ്' : 'Daily Current Affairs Quiz'}
      subtitle={quiz?.quiz_date ?? 'Today'}
      onBack={confirmLeaveQuiz}
      right={<LanguageToggle />}
    />
  );

  if (loading && !data) {
    return (
      <AppShell currentScreen="G1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading today's daily quiz..." />
        </View>
      </AppShell>
    );
  }

  if (error && !data) {
    return (
      <AppShell currentScreen="G1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Daily Quiz Unavailable" message={error} onRetry={loadQuiz} />
        </View>
      </AppShell>
    );
  }

  if (!data?.available || !quiz) {
    return (
      <AppShell currentScreen="G1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <EmptyState
            title="No Daily Quiz Today"
            description="Today’s daily current affairs quiz has not been published yet."
            actionLabel="Refresh"
            onAction={loadQuiz}
          />
        </View>
      </AppShell>
    );
  }

  if (quiz.already_attempted || result) {
    const score = result?.score ?? quiz.my_score ?? 0;
    return (
      <AppShell currentScreen="G1" hideNav header={header}>
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
          <LinearGradient colors={['#109CB0', '#17105F']} style={{ borderRadius: 16, padding: 20, gap: 6 }}>
            <Text style={{ color: '#FCD34D', fontSize: 11, fontWeight: '900' }}>DAILY QUIZ COMPLETED</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '900' }}>
              Score: {Number(score).toFixed(2)}
            </Text>
            {result?.rank ? (
              <Text style={{ color: '#DBEAFE', fontSize: 13, fontWeight: '800' }}>
                Rank #{result.rank}
              </Text>
            ) : null}
          </LinearGradient>

          <PrimaryButton
            label="View Daily Leaderboard"
            onPress={() =>
              router.replace({ pathname: '/daily-quiz/leaderboard', params: { quizId: quiz.id } } as Href)
            }
          />
        </ScrollView>
      </AppShell>
    );
  }

  if (questions.length === 0) {
    return (
      <AppShell currentScreen="G1" hideNav header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <EmptyState
            title="No questions available"
            description="No questions were loaded for today’s daily quiz."
            actionLabel="Refresh"
            onAction={loadQuiz}
          />
        </View>
      </AppShell>
    );
  }

  const current = questions[index];
  const body =
    current.translations[language]?.body ||
    current.translations.en?.body ||
    current.translations.ml?.body ||
    'Question unavailable';
  const selectedKey = answers[current.question_id];
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <AppShell currentScreen="G1" hideNav header={header}>
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
        <LinearGradient colors={['#109CB0', '#17105F']} style={{ borderRadius: 16, padding: 16, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: '#FCD34D', fontSize: 10, fontWeight: '900' }}>
              {quiz.quiz_date} • QUESTION {index + 1} OF {questions.length}
            </Text>
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>
              ⏱ {mins}:{secs}
            </Text>
          </View>
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800', lineHeight: 21 }}>{body}</Text>
        </LinearGradient>

        {submitError ? (
          <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{submitError}</Text>
        ) : null}

        <Card style={{ gap: 8 }}>
          {current.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            const label = opt.texts[language] || opt.texts.en || opt.texts.ml || opt.key;
            return (
              <Pressable
                key={opt.key}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setAnswers((prev) => ({ ...prev, [current.question_id]: opt.key }))}
                style={{
                  borderWidth: 2,
                  borderColor: isSelected ? colors.cobalt : colors.border,
                  borderRadius: radius.md,
                  backgroundColor: isSelected ? colors.infoBg : colors.surface,
                  padding: 12,
                }}
              >
                <Text style={{ color: colors.text, fontSize: 12, fontWeight: isSelected ? '800' : '600' }}>
                  {opt.key}) {label}
                </Text>
              </Pressable>
            );
          })}
        </Card>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton
            label="Previous"
            variant="secondary"
            disabled={index === 0}
            onPress={() => setIndex((v) => Math.max(0, v - 1))}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Next"
            disabled={index >= questions.length - 1}
            onPress={() => setIndex((v) => Math.min(questions.length - 1, v + 1))}
            style={{ flex: 1 }}
          />
        </View>

        <PrimaryButton
          label={submitting ? 'Submitting...' : 'Finish & View Daily Rank →'}
          disabled={submitting}
          onPress={handleSubmit}
        />
      </ScrollView>
    </AppShell>
  );
}
