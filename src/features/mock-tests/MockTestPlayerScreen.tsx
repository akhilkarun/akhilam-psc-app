import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  RotateCcw,
} from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, PrimaryButton } from '../../components/ui/AppPrimitives';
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
  const insets = useSafeAreaInsets();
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
  const answersRef = useRef<Record<number, string>>({});
  const reviewMarksRef = useRef<Record<number, boolean>>({});
  const submitLatestRef = useRef<() => Promise<void>>(async () => undefined);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    reviewMarksRef.current = reviewMarks;
  }, [reviewMarks]);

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
        const cachedAnswers = parsed.answers ?? {};
        const cachedReviews = parsed.reviewMarks ?? {};
        if (Number.isFinite(parsedDeadline) && parsedDeadline > Date.now()) {
          startedAtMsRef.current = parsedStart;
          deadlineMsRef.current = parsedDeadline;
          answersRef.current = cachedAnswers;
          reviewMarksRef.current = cachedReviews;
          setAttempt(parsed.attempt);
          setAnswers(cachedAnswers);
          setReviewMarks(cachedReviews);
          setRemainingSeconds(Math.max(0, Math.ceil((parsedDeadline - Date.now()) / 1000)));
          setLoading(false);
          return;
        }
        if (Number.isFinite(parsedStart) && parsed.attempt.attempt_id) {
          // Recover expired attempt by auto-submitting saved answers instead of discarding them.
          const elapsedMs = Math.max(1000, parsed.attempt.duration_minutes * 60_000);
          try {
            await mockExamApiService.submitAttempt(parsed.attempt.attempt_id, {
              time_taken_ms: elapsedMs,
              hmac_signature: parsed.attempt.hmac_signature,
              answers: parsed.attempt.questions.map((q) => ({
                question_id: q.question_id,
                selected_key: cachedAnswers[q.question_id] ?? null,
                time_spent_ms: 0,
                marked_for_review: Boolean(cachedReviews[q.question_id]),
              })),
            });
            await AsyncStorage.removeItem(key);
            router.replace({ pathname: '/G14', params: { attemptId: parsed.attempt.attempt_id } } as Href);
            return;
          } catch (submitErr) {
            setError(
              (submitErr as ApiError).message ||
                'Your previous exam ended while offline. Please retry to submit your saved answers.',
            );
            setLoading(false);
            return;
          }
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
  }, [params.mockId, router]);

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
    submitLatestRef.current = handleSubmit;
  }, [handleSubmit]);

  useEffect(() => {
    if (!attempt || deadlineMsRef.current === 0) return;

    const syncClock = () => {
      const remaining = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining === 0 && !submittingRef.current) {
        submitLatestRef.current().catch(() => undefined);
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
  }, [attempt]);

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

  const isUrgent = remainingSeconds < 300;
  const isMarked = Boolean(reviewMarks[currentQ.question_id]);
  const progressPct = Math.round(((currentIndex + 1) / Math.max(1, attempt.questions.length)) * 100);
  const isLastQuestion = currentIndex >= attempt.questions.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      {/* Clean Header — Title + Always-reachable Submit Pill */}
      <AppHeader
        title={language === 'ml' ? 'മോക്ക് ടെസ്റ്റ്' : 'Mock Test'}
        subtitle={
          language === 'ml'
            ? `${answeredCount} / ${attempt.questions.length} ഉത്തരം നൽകി`
            : `${answeredCount} of ${attempt.questions.length} answered`
        }
        onBack={confirmLeaveExam}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Submit exam"
            disabled={submitting}
            onPress={() => setConfirmOpen(true)}
            style={({ pressed }) => [
              {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 15,
                paddingVertical: 9,
                borderRadius: radius.pill,
                backgroundColor: colors.accent,
                opacity: pressed || submitting ? 0.78 : 1,
              },
            ]}
          >
            <Check size={14} color="#FFFFFF" strokeWidth={2.6} />
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
              {submitting ? 'Submitting...' : language === 'ml' ? 'സമർപ്പിക്കുക' : 'Submit'}
            </Text>
          </Pressable>
        }
      />

      {/* Crisp Progress Hairline */}
      <View style={{ height: 3, backgroundColor: colors.surfaceSubtle }}>
        <View
          style={{
            height: '100%',
            width: `${progressPct}%`,
            backgroundColor: colors.primary,
          }}
        />
      </View>

      {/* Single Non-redundant Exam Status Strip */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: spacing.lg,
          paddingVertical: 10,
          backgroundColor: colors.surface,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.divider,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: radius.pill,
            backgroundColor: isUrgent ? colors.dangerBg : colors.surfaceSubtle,
          }}
        >
          <Clock size={14} color={isUrgent ? colors.danger : colors.text} strokeWidth={2.2} />
          <Text
            style={{
              color: isUrgent ? colors.danger : colors.text,
              fontSize: 13.5,
              fontWeight: '800',
              fontVariant: ['tabular-nums'],
            }}
          >
            {mins}:{secs}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open question palette, ${answeredCount} answered`}
          onPress={() => setPaletteOpen(true)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 11,
            paddingVertical: 6,
            borderRadius: radius.pill,
            backgroundColor: colors.surfaceSubtle,
            borderWidth: 1,
            borderColor: colors.border,
            opacity: pressed ? 0.78 : 1,
          })}
        >
          <LayoutGrid size={14} color={colors.primary} strokeWidth={2} />
          <Text
            style={{
              color: colors.text,
              fontSize: 12.5,
              fontWeight: '700',
              fontVariant: ['tabular-nums'],
            }}
          >
            {language === 'ml' ? 'പാലറ്റ്' : 'Palette'} · {answeredCount}/{attempt.questions.length}
          </Text>
        </Pressable>
      </View>

      {/* Main Scrollable Question Body */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: spacing.xxl,
          gap: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {submitError ? (
          <View
            style={{
              backgroundColor: colors.dangerBg,
              borderColor: colors.dangerBorder,
              borderWidth: 1,
              borderRadius: radius.md,
              padding: 12,
            }}
          >
            <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '600' }}>
              {submitError}
            </Text>
          </View>
        ) : null}

        {/* Scholarly Question Stem Container */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: radius.lg,
            padding: 18,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text
              style={{
                color: colors.primary,
                fontSize: 11.5,
                fontWeight: '800',
                letterSpacing: 0.7,
                textTransform: 'uppercase',
                fontVariant: ['tabular-nums'],
              }}
            >
              {language === 'ml'
                ? `ചോദ്യം ${currentIndex + 1} / ${attempt.questions.length}`
                : `QUESTION ${currentIndex + 1} OF ${attempt.questions.length}`}
            </Text>
            {isMarked ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: radius.pill,
                  backgroundColor: colors.accentSoft,
                }}
              >
                <Flag size={11} color={colors.accent} strokeWidth={2.4} />
                <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '700' }}>
                  {language === 'ml' ? 'റിവ്യൂ' : 'Marked'}
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            style={{
              color: colors.text,
              fontSize: 18,
              fontWeight: '700',
              lineHeight: language === 'ml' ? 30 : 27,
              letterSpacing: -0.1,
            }}
          >
            {qBody}
          </Text>
        </View>

        {/* Crisp Accessible Answer Option Rows */}
        <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
          {currentQ.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            const label = opt.texts[language] || opt.texts.en || opt.texts.ml || opt.key;
            return (
              <Pressable
                key={opt.key}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Option ${opt.key}: ${label}`}
                onPress={() => {
                  const next = { ...answers, [currentQ.question_id]: opt.key };
                  setAnswers(next);
                  persistProgress(attempt, next, reviewMarks);
                }}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 58,
                  borderWidth: isSelected ? 2 : 1,
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderRadius: radius.md,
                  backgroundColor: isSelected ? colors.primarySoft : colors.surface,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  opacity: pressed ? 0.88 : 1,
                })}
              >
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    backgroundColor: isSelected ? colors.primary : colors.surfaceSubtle,
                    borderWidth: isSelected ? 0 : 1,
                    borderColor: colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isSelected ? (
                    <Check size={15} color={colors.buttonPrimaryText} strokeWidth={2.8} />
                  ) : (
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 12.5,
                        fontWeight: '700',
                      }}
                    >
                      {opt.key}
                    </Text>
                  )}
                </View>
                <Text
                  style={{
                    flex: 1,
                    color: colors.text,
                    fontSize: 15,
                    lineHeight: language === 'ml' ? 24 : 21.5,
                    fontWeight: isSelected ? '700' : '500',
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Inline Secondary Controls */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 2,
          }}
        >
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isMarked }}
            onPress={() => {
              const nextReviews = {
                ...reviewMarks,
                [currentQ.question_id]: !reviewMarks[currentQ.question_id],
              };
              setReviewMarks(nextReviews);
              persistProgress(attempt, answers, nextReviews);
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: radius.pill,
              backgroundColor: isMarked ? colors.accentSoft : 'transparent',
              opacity: pressed ? 0.78 : 1,
            })}
          >
            <Flag
              size={14}
              color={isMarked ? colors.accent : colors.secondary}
              strokeWidth={2.2}
            />
            <Text
              style={{
                color: isMarked ? colors.accent : colors.secondary,
                fontSize: 13,
                fontWeight: '700',
              }}
            >
              {isMarked
                ? language === 'ml'
                  ? 'റിവ്യൂവിനായി അടയാളപ്പെടുത്തി'
                  : 'Marked for Review'
                : language === 'ml'
                  ? 'റിവ്യൂവിനായി അടയാളപ്പെടുത്തുക'
                  : 'Mark for Review'}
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
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                paddingHorizontal: 10,
                paddingVertical: 8,
                opacity: pressed ? 0.72 : 1,
              })}
            >
              <RotateCcw size={13.5} color={colors.danger} strokeWidth={2.2} />
              <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '700' }}>
                {language === 'ml' ? 'ഒഴിവാക്കുക' : 'Clear'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>

      {/* Anchored Thumb-Friendly Bottom Exam Dock */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: spacing.lg,
          paddingTop: 12,
          paddingBottom: Math.max(insets.bottom, 12),
          backgroundColor: colors.surface,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        }}
      >
        <Pressable
          accessibilityRole="button"
          disabled={currentIndex === 0}
          onPress={() => setCurrentIndex((v) => Math.max(0, v - 1))}
          style={({ pressed }) => ({
            flex: 1,
            minHeight: 48,
            borderRadius: radius.button,
            backgroundColor: colors.buttonSecondaryBg,
            borderWidth: 1,
            borderColor: colors.buttonSecondaryBorder,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            opacity: currentIndex === 0 ? 0.45 : pressed ? 0.84 : 1,
          })}
        >
          <ChevronLeft size={18} color={colors.buttonSecondaryText} strokeWidth={2.2} />
          <Text style={{ color: colors.buttonSecondaryText, fontSize: 14, fontWeight: '700' }}>
            {language === 'ml' ? 'മുൻപ്' : 'Previous'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (isLastQuestion) {
              setConfirmOpen(true);
            } else {
              setCurrentIndex((v) => Math.min(attempt.questions.length - 1, v + 1));
            }
          }}
          style={({ pressed }) => ({
            flex: 1.35,
            minHeight: 48,
            borderRadius: radius.button,
            backgroundColor: colors.buttonPrimaryBg,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            opacity: pressed ? 0.88 : 1,
          })}
        >
          <Text style={{ color: colors.buttonPrimaryText, fontSize: 14, fontWeight: '700' }}>
            {isLastQuestion
              ? language === 'ml'
                ? 'പരീക്ഷ സമർപ്പിക്കുക'
                : 'Review & Submit'
              : language === 'ml'
                ? 'അടുത്തത്'
                : 'Next'}
          </Text>
          {!isLastQuestion ? (
            <ChevronRight size={18} color={colors.buttonPrimaryText} strokeWidth={2.2} />
          ) : null}
        </Pressable>
      </View>

      {/* Question Palette Modal (Scrollable for 100-question exams) */}
      <Modal transparent visible={paletteOpen} animationType="fade" onRequestClose={() => setPaletteOpen(false)}>
        <Pressable
          onPress={() => setPaletteOpen(false)}
          style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.lg }}
        >
          <Pressable
            onPress={() => undefined}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.xl,
              padding: spacing.lg,
              maxHeight: '78%',
              gap: 14,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>
                {language === 'ml' ? 'ചോദ്യ പാലറ്റ്' : 'Question Palette'}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 12.5, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                {answeredCount}/{attempt.questions.length}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {[
                { label: `Answered (${answeredCount})`, color: colors.success },
                { label: `Marked (${markedCount})`, color: colors.accent },
                { label: 'Both', color: colors.primary },
                { label: `Left (${unansweredCount})`, color: colors.surfaceSubtle },
              ].map((leg) => (
                <View key={leg.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 3,
                      backgroundColor: leg.color,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  />
                  <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '500' }}>
                    {leg.label}
                  </Text>
                </View>
              ))}
            </View>
            <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 4 }}>
              {attempt.questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.question_id]);
                const qMarked = Boolean(reviewMarks[q.question_id]);
                const bg =
                  isAnswered && qMarked
                    ? colors.primary
                    : qMarked
                      ? colors.accent
                      : isAnswered
                        ? colors.success
                        : colors.surfaceSubtle;
                const txt = qMarked || isAnswered ? '#FFFFFF' : colors.text;
                return (
                  <Pressable
                    key={q.question_id}
                    accessibilityRole="button"
                    accessibilityLabel={`Go to question ${idx + 1}`}
                    onPress={() => {
                      setCurrentIndex(idx);
                      setPaletteOpen(false);
                    }}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: radius.sm,
                      backgroundColor: bg,
                      borderWidth: idx === currentIndex ? 2 : 1,
                      borderColor: idx === currentIndex ? colors.text : colors.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: txt, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                      {idx + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <PrimaryButton label={language === 'ml' ? 'അടയ്ക്കുക' : 'Close'} onPress={() => setPaletteOpen(false)} />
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
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.xl,
              padding: spacing.xl,
              gap: 16,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
              {language === 'ml' ? 'മോക്ക് പരീക്ഷ സമർപ്പിക്കണോ?' : 'Submit Mock Exam?'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1, backgroundColor: colors.successBg, borderRadius: radius.md, padding: 10, alignItems: 'center' }}>
                <Text style={{ color: colors.successText, fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{answeredCount}</Text>
                <Text style={{ color: colors.successText, fontSize: 11, fontWeight: '600' }}>Answered</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: 10, alignItems: 'center' }}>
                <Text style={{ color: colors.accent, fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{markedCount}</Text>
                <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '600' }}>Marked</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: colors.surfaceSubtle, borderRadius: radius.md, padding: 10, alignItems: 'center' }}>
                <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{unansweredCount}</Text>
                <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '600' }}>Left</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton
                label={language === 'ml' ? 'റദ്ദാക്കുക' : 'Cancel'}
                variant="secondary"
                onPress={() => setConfirmOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label={submitting ? 'Submitting...' : language === 'ml' ? 'സമർപ്പിക്കുക' : 'Confirm Submit'}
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
