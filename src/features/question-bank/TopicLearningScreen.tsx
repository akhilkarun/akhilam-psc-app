import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type ApiQuestion, catalogApiService } from '../exams/services/catalogApiService';
import { workspaceApiService } from '../notes/services/workspaceApiService';

function normalizeKey(key: string | undefined | null): string {
  return (key ?? '').trim().toUpperCase();
}

export function TopicLearningScreen() {
  const params = useLocalSearchParams<{ topicId?: string; topicName?: string }>();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);

  const [activeTopicId, setActiveTopicId] = useState<string | null>(params.topicId ?? null);
  const [questions, setQuestions] = useState<ApiQuestion[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextError, setNextError] = useState<string | null>(null);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answersByUuid, setAnswersByUuid] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [reportStatus, setReportStatus] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);
  const loadingMoreRef = useRef(false);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNextError(null);
    setShowSummary(false);
    try {
      let topicId = params.topicId;
      if (!topicId) {
        const subjects = await catalogApiService.fetchSubjects();
        topicId = subjects[0]?.chapters?.[0]?.topics?.[0]?.id;
      }
      if (!topicId) {
        setActiveTopicId(null);
        setQuestions([]);
        setTotalQuestions(0);
        setCurrentPage(1);
        setLastPage(1);
        return;
      }
      setActiveTopicId(topicId);
      const result = await catalogApiService.fetchTopicQuestionsPage(topicId, 1, 20);
      setQuestions(result.items);
      setCurrentPage(result.meta.current_page);
      setLastPage(result.meta.last_page);
      setTotalQuestions(result.meta.total);
      setQuestionIndex(0);
      setAnswersByUuid({});
      setReportStatus(null);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load topic questions.');
    } finally {
      setLoading(false);
    }
  }, [params.topicId]);

  useEffect(() => {
    void loadQuestions();
  }, [loadQuestions]);

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of questions) {
      const selected = answersByUuid[q.uuid];
      if (!selected) continue;
      answered += 1;
      if (normalizeKey(selected) === normalizeKey(q.correct_key)) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return { answered, correct, wrong, accuracy };
  }, [answersByUuid, questions]);

  const handleNext = useCallback(async () => {
    setNextError(null);
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((value) => value + 1);
      setReportStatus(null);
      return;
    }

    if (currentPage < lastPage && activeTopicId) {
      if (loadingMoreRef.current) return;
      loadingMoreRef.current = true;
      setLoadingMore(true);
      try {
        const nextPage = currentPage + 1;
        const result = await catalogApiService.fetchTopicQuestionsPage(activeTopicId, nextPage, 20);
        setCurrentPage(result.meta.current_page);
        setLastPage(result.meta.last_page);
        setTotalQuestions(result.meta.total);

        if (result.items.length > 0) {
          const existingIds = new Set(questions.map((q) => q.uuid));
          const uniqueNew = result.items.filter((q) => !existingIds.has(q.uuid));
          if (uniqueNew.length > 0) {
            setQuestions((prev) => [...prev, ...uniqueNew]);
            setQuestionIndex(questions.length);
            setReportStatus(null);
            return;
          }
        }
        setShowSummary(true);
      } catch (err) {
        setNextError((err as ApiError).message || 'Unable to load the next questions. Please retry.');
      } finally {
        setLoadingMore(false);
        loadingMoreRef.current = false;
      }
      return;
    }

    setShowSummary(true);
  }, [activeTopicId, currentPage, lastPage, questionIndex, questions]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading topic questions..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Unable to load questions" message={error} onRetry={loadQuestions} />
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <EmptyState
          title="No questions in this topic"
          description="Published questions for this topic will appear here."
          actionLabel="Refresh"
          onAction={loadQuestions}
        />
      </View>
    );
  }

  if (showSummary) {
    const displayTotal = Math.max(totalQuestions, questions.length);
    return (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
        <Card style={{ backgroundColor: colors.primary, borderWidth: 0, alignItems: 'center', gap: 6, padding: 20 }}>
          <Text style={{ color: '#FCD34D', fontSize: 10, fontWeight: '900' }}>TOPIC PRACTICE COMPLETE</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900' }}>
            {stats.correct} Correct • {stats.wrong} Wrong
          </Text>
          <Text style={{ color: '#DBEAFE', fontSize: 12, fontWeight: '700' }}>
            Answered {stats.answered} of {displayTotal} questions • Accuracy {stats.accuracy}%
          </Text>
        </Card>
        <PrimaryButton
          label="Review Questions"
          variant="secondary"
          onPress={() => {
            setShowSummary(false);
            setQuestionIndex(0);
          }}
        />
        <PrimaryButton
          label="Restart Topic Practice"
          onPress={() => {
            setShowSummary(false);
            setQuestionIndex(0);
            setAnswersByUuid({});
            setReportStatus(null);
          }}
        />
      </ScrollView>
    );
  }

  const safeIndex = Math.max(0, Math.min(questionIndex, questions.length - 1));
  const current = questions[safeIndex];
  const selectedKey = answersByUuid[current.uuid] ?? null;
  const normalizedSelected = normalizeKey(selectedKey);
  const normalizedCorrect = normalizeKey(current.correct_key);
  const hasMorePages = currentPage < lastPage;
  const isFinalQuestion = safeIndex >= questions.length - 1 && !hasMorePages;
  const displayTotal = Math.max(totalQuestions, questions.length);

  const questionText =
    current.translations[language]?.body ||
    current.translations.en?.body ||
    current.translations.ml?.body ||
    'Question unavailable';
  const explanationText =
    current.explanations?.find((e) => e.lang === language)?.body ??
    current.explanations?.[0]?.body;
  const isSaved = bookmarks.includes(current.uuid);

  const handleToggleBookmark = () => {
    toggleBookmark(current.uuid);
    if (isSaved) {
      workspaceApiService.removeBookmark(current.uuid).catch(() => undefined);
    } else {
      workspaceApiService.saveBookmark({ type: 'question', itemId: current.uuid }).catch(() => undefined);
    }
  };

  const handleReport = async () => {
    if (reporting) return;
    setReporting(true);
    try {
      const msg = await catalogApiService.reportQuestion(current.uuid, 'wrong_answer');
      setReportStatus(msg || 'Question reported.');
    } catch (err) {
      setReportStatus((err as ApiError).message || 'Unable to report question.');
    } finally {
      setReporting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: colors.cobalt, fontSize: 10, fontWeight: '900', flex: 1 }}>
            {params.topicName ?? 'Topic Practice'} • Q {safeIndex + 1}/{displayTotal}
          </Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable accessibilityRole="button" disabled={reporting} onPress={handleReport}>
              <Text style={{ color: colors.crimson, fontSize: 10, fontWeight: '800' }}>
                {reporting ? '...' : '⚑ Report'}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={handleToggleBookmark}>
              <Text style={{ color: colors.amber, fontSize: 10, fontWeight: '800' }}>
                {isSaved ? '★ Saved' : '☆ Save'}
              </Text>
            </Pressable>
          </View>
        </View>
        {reportStatus ? (
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{reportStatus}</Text>
        ) : null}
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 20, marginTop: 8 }}>
          {questionText}
        </Text>
        {current.options.map((option) => {
          const optKey = normalizeKey(option.key);
          const isSelected = selectedKey !== null && normalizedSelected === optKey;
          const isCorrect = normalizedCorrect !== '' && optKey === normalizedCorrect;
          const showAsCorrect = selectedKey !== null && isCorrect;
          const optionLabel = option.texts[language] || option.texts.en || option.texts.ml || option.key;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() =>
                setAnswersByUuid((prev) => ({
                  ...prev,
                  [current.uuid]: option.key,
                }))
              }
              style={{
                marginTop: 8,
                borderWidth: 2,
                borderColor: isSelected
                  ? isCorrect
                    ? colors.emerald
                    : colors.crimson
                  : showAsCorrect
                    ? colors.emerald
                    : colors.border,
                borderRadius: radius.md,
                backgroundColor: isSelected
                  ? isCorrect
                    ? colors.successBg
                    : colors.dangerBg
                  : showAsCorrect
                    ? colors.successBg
                    : colors.surface,
                padding: 12,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>
                {option.key}. {optionLabel}
              </Text>
            </Pressable>
          );
        })}
        {selectedKey !== null && explanationText ? (
          <Text
            style={{
              color: colors.secondary,
              backgroundColor: colors.infoBg,
              borderRadius: radius.md,
              padding: 10,
              fontSize: 11,
              lineHeight: 17,
              marginTop: 10,
            }}
          >
            {explanationText}
          </Text>
        ) : null}
      </Card>

      {nextError ? (
        <Text style={{ color: colors.crimson, fontSize: 11.5, fontWeight: '700' }}>{nextError}</Text>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Previous"
          variant="secondary"
          disabled={safeIndex === 0 || loadingMore}
          onPress={() => {
            setQuestionIndex((value) => Math.max(0, value - 1));
            setNextError(null);
            setReportStatus(null);
          }}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label={loadingMore ? 'Loading...' : isFinalQuestion ? 'Finish & Summary' : 'Next'}
          disabled={loadingMore}
          onPress={() => void handleNext()}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
