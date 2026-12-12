import { useCallback, useEffect, useState } from 'react';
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

export function TopicLearningScreen() {
  const params = useLocalSearchParams<{ topicId?: string; topicName?: string }>();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);

  const [questions, setQuestions] = useState<ApiQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [reportStatus, setReportStatus] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let topicId = params.topicId;
      if (!topicId) {
        const subjects = await catalogApiService.fetchSubjects();
        topicId = subjects[0]?.chapters?.[0]?.topics?.[0]?.id;
      }
      if (!topicId) {
        setQuestions([]);
        return;
      }
      const list = await catalogApiService.fetchTopicQuestions(topicId);
      setQuestions(list);
      setQuestionIndex(0);
      setSelectedKey(null);
      setReportStatus(null);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load topic questions.');
    } finally {
      setLoading(false);
    }
  }, [params.topicId]);

  useEffect(() => {
    loadQuestions().catch(() => undefined);
  }, [loadQuestions]);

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

  const current = questions[questionIndex % questions.length];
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
            {params.topicName ?? 'Topic Practice'} • Q {questionIndex + 1}/{questions.length}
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
          const isSelected = selectedKey === option.key;
          const isCorrect = option.key === current.correct_key;
          const optionLabel = option.texts[language] || option.texts.en || option.texts.ml || option.key;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setSelectedKey(option.key)}
              style={{
                marginTop: 8,
                borderWidth: 2,
                borderColor: isSelected ? (isCorrect ? colors.emerald : colors.crimson) : colors.border,
                borderRadius: radius.md,
                backgroundColor: isSelected
                  ? isCorrect
                    ? colors.successBg
                    : colors.dangerBg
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

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Previous"
          variant="secondary"
          disabled={questionIndex === 0}
          onPress={() => {
            setQuestionIndex((value) => Math.max(0, value - 1));
            setSelectedKey(null);
            setReportStatus(null);
          }}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="Next"
          disabled={questionIndex >= questions.length - 1}
          onPress={() => {
            setQuestionIndex((value) => Math.min(questions.length - 1, value + 1));
            setSelectedKey(null);
            setReportStatus(null);
          }}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
