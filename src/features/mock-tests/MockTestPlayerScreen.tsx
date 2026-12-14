import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  mockExamApiService,
  type StartMockAttemptResponse,
} from './services/mockExamApiService';

type PersistedAttemptState = {
  attempt: StartMockAttemptResponse;
  answers: Record<number, string>;
  reviewMarks: Record<number, boolean>;
};

export function MockTestPlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mockId?: string }>();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [resolvedMockId, setResolvedMockId] = useState<string>(params.mockId ?? '');
  const [attempt, setAttempt] = useState<StartMockAttemptResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [reviewMarks, setReviewMarks] = useState<Record<number, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submittingRef = useRef(false);
  const deadlineMsRef = useRef<number>(0);
  const startedAtMsRef = useRef<number>(Date.now());

  const cacheKey = resolvedMockId ? `akhilam_mock_attempt_${resolvedMockId}` : '';

  const persistProgress = useCallback(
    (nextAttempt: StartMockAttemptResponse, nextAnswers: Record<number, string>, nextReviews: Record<number, boolean>) => {
      if (!cacheKey) return;
      const payload: PersistedAttemptState = {
        attempt: nextAttempt,
        answers: nextAnswers,
        reviewMarks: nextReviews,
      };
      AsyncStorage.setItem(cacheKey, JSON.stringify(payload)).catch(() => undefined);
    },
    [cacheKey],
  );

  const startOrRecoverExam = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let targetMockId = params.mockId;
      if (!targetMockId) {
        const list = await mockExamApiService.fetchMockExams();
        targetMockId = list[0]?.id;
      }
      if (!targetMockId) {
        setAttempt(null);
        return;
      }
      setResolvedMockId(targetMockId);
      const key = `akhilam_mock_attempt_${targetMockId}`;
      const rawCached = await AsyncStorage.getItem(key);
      if (rawCached) {
        const parsed = JSON.parse(rawCached) as PersistedAttemptState;
        const parsedStart = Date.parse(parsed.attempt.started_at);
        const parsedDeadline = parsedStart + parsed.attempt.duration_minutes * 60_000;
        if (Number.isFinite(parsedDeadline) && parsedDeadline > Date.now()) {
          startedAtMsRef.current = parsedStart;
          deadlineMsRef.current = parsedDeadline;
          setAttempt(parsed.attempt);
          setAnswers(parsed.answers ?? {});
          setReviewMarks(parsed.reviewMarks ?? {});
          setRemainingSeconds(Math.max(0, Math.ceil((parsedDeadline - Date.now()) / 1000)));
          setLoading(false);
          return;
        }
        await AsyncStorage.removeItem(key);
      }

      const started = await mockExamApiService.startAttempt(targetMockId);
      const serverStart = Date.parse(started.started_at);
      const safeStart = Number.isFinite(serverStart) ? serverStart : Date.now();
      const deadline = safeStart + started.duration_minutes * 60_000;
      startedAtMsRef.current = safeStart;
      deadlineMsRef.current = deadline;
      setAttempt(started);
      setAnswers({});
      setReviewMarks({});
      setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      AsyncStorage.setItem(
        key,
        JSON.stringify({ attempt: started, answers: {}, reviewMarks: {} }),
      ).catch(() => undefined);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to start mock exam.');
    } finally {
      setLoading(false);
    }
  }, [params.mockId]);

  useEffect(() => {
    startOrRecoverExam().catch(() => undefined);
  }, [startOrRecoverExam]);

  const handleSubmit = useCallback(async () => {
    if (!attempt || submittingRef.current || submitting) return;
    submittingRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    setSubmitError(null);
    try {
      const elapsedMs = Math.max(1000, Date.now() - startedAtMsRef.current);
      const formattedAnswers = attempt.questions.map((q) => ({
        question_id: q.question_id,
        selected_key: answers[q.question_id] ?? null,
        time_spent_ms: 0,
        marked_for_review: Boolean(reviewMarks[q.question_id]),
      }));
      await mockExamApiService.submitAttempt(attempt.attempt_id, {
        time_taken_ms: elapsedMs,
        hmac_signature: attempt.hmac_signature,
        answers: formattedAnswers,
      });
      if (cacheKey) {
        AsyncStorage.removeItem(cacheKey).catch(() => undefined);
      }
      router.replace({ pathname: '/G14', params: { attemptId: attempt.attempt_id } } as Href);
    } catch (err) {
      setSubmitError((err as ApiError).message || 'Failed to submit mock exam.');
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  }, [answers, attempt, cacheKey, reviewMarks, router, submitting]);

  useEffect(() => {
    if (!attempt || deadlineMsRef.current === 0) return;

    const syncClock = () => {
      const remaining = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining === 0 && !submittingRef.current) {
        handleSubmit().catch(() => undefined);
      }
    };

    const interval = setInterval(syncClock, 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncClock();
    });

    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [attempt, handleSubmit]);

  const confirmLeaveExam = useCallback(() => {
    Alert.alert(
      'Leave Mock Exam?',
      'Your answers are saved locally, but the exam timer continues running.',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/G1' as Href);
            }
          },
        },
      ],
    );
  }, [router]);

  useHardwareBack(() => {
    confirmLeaveExam();
    return true;
  }, Boolean(attempt && !submitting));

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Preparing mock exam..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Unable to start mock" message={error} onRetry={startOrRecoverExam} />
      </View>
    );
  }

  if (!attempt || attempt.questions.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <EmptyState
          title="No mock exam available"
          description="No published mock exam questions were found."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const currentQ = attempt.questions[currentIndex];
  const qBody =
    currentQ.translations[language]?.body ||
    currentQ.translations.en?.body ||
    currentQ.translations.ml?.body ||
    'Question unavailable';
  const mins = Math.floor(remainingSeconds / 60);
  const secs = String(remainingSeconds % 60).padStart(2, '0');
  const selectedKey = answers[currentQ.question_id];

  const answeredCount = attempt.questions.filter((q) => Boolean(answers[q.question_id])).length;
  const markedCount = attempt.questions.filter((q) => Boolean(reviewMarks[q.question_id])).length;
  const unansweredCount = attempt.questions.length - answeredCount;

  return (
    <View style={{ flex: 1 }}>
      <AppHeader
        title="Mock Test Player"
        subtitle={`Q ${currentIndex + 1} of ${attempt.questions.length}`}
        onBack={confirmLeaveExam}
        right={<LanguageToggle />}
      />
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '900' }}>
            Q {currentIndex + 1} / {attempt.questions.length}
          </Text>
          <Pressable accessibilityRole="button" onPress={() => setPaletteOpen(true)}>
            <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>
              Palette ({answeredCount}/{attempt.questions.length})
            </Text>
          </Pressable>
          <Text style={{ color: remainingSeconds < 300 ? colors.crimson : colors.text, fontSize: 13, fontWeight: '900' }}>
            ⏱ {mins}:{secs}
          </Text>
        </Card>

        {submitError ? (
          <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{submitError}</Text>
        ) : null}

        <Card style={{ gap: 8 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800', lineHeight: 21 }}>{qBody}</Text>
          {currentQ.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            const label = opt.texts[language] || opt.texts.en || opt.texts.ml || opt.key;
            return (
              <Pressable
                key={opt.key}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  const next = { ...answers, [currentQ.question_id]: opt.key };
                  setAnswers(next);
                  persistProgress(attempt, next, reviewMarks);
                }}
                style={{
                  borderWidth: 2,
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderRadius: radius.md,
                  backgroundColor: isSelected ? '#EEF4FF' : colors.surface,
                  padding: 12,
                }}
              >
                <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                  {opt.key}. {label}
                </Text>
              </Pressable>
            );
          })}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: Boolean(reviewMarks[currentQ.question_id]) }}
              onPress={() => {
                const nextReviews = {
                  ...reviewMarks,
                  [currentQ.question_id]: !reviewMarks[currentQ.question_id],
                };
                setReviewMarks(nextReviews);
                persistProgress(attempt, answers, nextReviews);
              }}
            >
              <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '800' }}>
                {reviewMarks[currentQ.question_id] ? '★ Marked for Review' : '☆ Mark for Review'}
              </Text>
            </Pressable>

            {selectedKey ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  const next = { ...answers };
                  delete next[currentQ.question_id];
                  setAnswers(next);
                  persistProgress(attempt, next, reviewMarks);
                }}
              >
                <Text style={{ color: colors.crimson, fontSize: 11, fontWeight: '800' }}>Clear Answer</Text>
              </Pressable>
            ) : null}
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton
            label="Previous"
            variant="secondary"
            disabled={currentIndex === 0}
            onPress={() => setCurrentIndex((v) => Math.max(0, v - 1))}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Next"
            disabled={currentIndex >= attempt.questions.length - 1}
            onPress={() => setCurrentIndex((v) => Math.min(attempt.questions.length - 1, v + 1))}
            style={{ flex: 1 }}
          />
        </View>

        <PrimaryButton
          label={submitting ? 'Submitting...' : 'Submit Exam'}
          disabled={submitting}
          onPress={() => setConfirmOpen(true)}
        />
      </ScrollView>

      {/* Question Palette Modal */}
      <Modal transparent visible={paletteOpen} animationType="fade" onRequestClose={() => setPaletteOpen(false)}>
        <Pressable
          onPress={() => setPaletteOpen(false)}
          style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.lg }}
        >
          <Pressable
            onPress={() => undefined}
            style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, gap: 12 }}
          >
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '900' }}>Question Palette</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {[
                { label: 'Answered', color: colors.emerald },
                { label: 'Marked', color: colors.saffron },
                { label: 'Ans + Marked', color: '#7C3AED' },
                { label: 'Unanswered', color: colors.slate100 },
              ].map((leg) => (
                <View key={leg.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: leg.color, borderWidth: 1, borderColor: colors.border }} />
                  <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '600' }}>{leg.label}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {attempt.questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.question_id]);
                const isMarked = Boolean(reviewMarks[q.question_id]);
                const bg =
                  isAnswered && isMarked
                    ? '#7C3AED'
                    : isMarked
                      ? colors.saffron
                      : isAnswered
                        ? colors.emerald
                        : colors.slate100;
                const txt = isMarked || isAnswered ? '#FFFFFF' : colors.text;
                return (
                  <Pressable
                    key={q.question_id}
                    onPress={() => {
                      setCurrentIndex(idx);
                      setPaletteOpen(false);
                    }}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      backgroundColor: bg,
                      borderWidth: idx === currentIndex ? 2 : 0,
                      borderColor: colors.primary,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: txt, fontSize: 12, fontWeight: '800' }}>{idx + 1}</Text>
                  </Pressable>
                );
              })}
            </View>
            <PrimaryButton label="Close" onPress={() => setPaletteOpen(false)} />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Submit Confirmation Modal */}
      <Modal transparent visible={confirmOpen} animationType="fade" onRequestClose={() => setConfirmOpen(false)}>
        <Pressable
          onPress={() => setConfirmOpen(false)}
          style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.lg }}
        >
          <Pressable
            onPress={() => undefined}
            style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, gap: 12 }}
          >
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '900' }}>Submit Mock Exam?</Text>
            <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 19 }}>
              Answered: {answeredCount} • Marked for Review: {markedCount} • Unanswered: {unansweredCount}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <PrimaryButton
                label="Cancel"
                variant="secondary"
                onPress={() => setConfirmOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label={submitting ? 'Submitting...' : 'Confirm Submit'}
                disabled={submitting}
                onPress={handleSubmit}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
