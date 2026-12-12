import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  mockExamApiService,
  type StartMockAttemptResponse,
} from './services/mockExamApiService';

export function MockTestPlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mockId?: string }>();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [attempt, setAttempt] = useState<StartMockAttemptResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [reviewMarks, setReviewMarks] = useState<Record<number, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const startedAtMsRef = useRef<number>(Date.now());

  const startExam = useCallback(async () => {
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
      const started = await mockExamApiService.startAttempt(targetMockId);
      setAttempt(started);
      setRemainingSeconds(started.duration_minutes * 60);
      startedAtMsRef.current = Date.now();
    } catch (err) {
      setError((err as ApiError).message || 'Unable to start mock exam.');
    } finally {
      setLoading(false);
    }
  }, [params.mockId]);

  useEffect(() => {
    startExam().catch(() => undefined);
  }, [startExam]);

  useEffect(() => {
    if (!attempt || remainingSeconds <= 0) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, remainingSeconds]);

  const handleSubmit = async () => {
    if (!attempt || submittingRef.current || submitting) return;
    submittingRef.current = true;
    setSubmitting(true);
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
      router.replace({ pathname: '/G14', params: { attemptId: attempt.attempt_id } } as Href);
    } catch (err) {
      setSubmitError((err as ApiError).message || 'Failed to submit mock exam.');
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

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
        <ErrorState title="Unable to start mock" message={error} onRetry={startExam} />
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

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '900' }}>
          Q {currentIndex + 1} / {attempt.questions.length}
        </Text>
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
              onPress={() => setAnswers((prev) => ({ ...prev, [currentQ.question_id]: opt.key }))}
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

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: Boolean(reviewMarks[currentQ.question_id]) }}
          onPress={() =>
            setReviewMarks((prev) => ({
              ...prev,
              [currentQ.question_id]: !prev[currentQ.question_id],
            }))
          }
          style={{ marginTop: 4 }}
        >
          <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '800' }}>
            {reviewMarks[currentQ.question_id] ? '★ Marked for Review' : '☆ Mark for Review'}
          </Text>
        </Pressable>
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
        onPress={handleSubmit}
      />
    </ScrollView>
  );
}
