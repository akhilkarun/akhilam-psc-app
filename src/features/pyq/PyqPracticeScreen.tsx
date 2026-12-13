import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type ApiQuestion, catalogApiService } from '../exams/services/catalogApiService';

export function PyqPracticeScreen() {
  const params = useLocalSearchParams<{ examId?: string; paperId?: string; initialIndex?: string }>();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const examId = params.examId || primaryExamId;

  const [questions, setQuestions] = useState<ApiQuestion[]>([]);
  const [paperTitle, setPaperTitle] = useState<string>('PYQ PRACTICE');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [reportStatus, setReportStatus] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let loadedQuestions: ApiQuestion[] = [];
      if (params.paperId) {
        const paper = await catalogApiService.fetchPyqPaperDetail(params.paperId);
        setPaperTitle(language === 'ml' ? (paper.title_ml || paper.title_en) : paper.title_en);
        loadedQuestions = paper.questions ?? [];
      } else if (examId) {
        loadedQuestions = await catalogApiService.fetchExamQuestions(examId);
      }
      setQuestions(loadedQuestions);
      const parsedIdx = Number(params.initialIndex ?? 0);
      const safeIdx = Number.isFinite(parsedIdx) && parsedIdx >= 0 && parsedIdx < loadedQuestions.length ? parsedIdx : 0;
      setIndex(safeIdx);
      setSelectedKey(null);
      setReportStatus(null);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load PYQ practice questions.');
    } finally {
      setLoading(false);
    }
  }, [examId, language, params.initialIndex, params.paperId]);

  useEffect(() => {
    loadQuestions().catch(() => undefined);
  }, [loadQuestions]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading PYQ practice..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Practice Unavailable" message={error} onRetry={loadQuestions} />
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <EmptyState
          title="No PYQ questions available"
          description="Select a paper or examination with published questions to practice."
          actionLabel="Refresh"
          onAction={loadQuestions}
        />
      </View>
    );
  }

  const current = questions[index];
  const body =
    current.translations[language]?.body ||
    current.translations.en?.body ||
    current.translations.ml?.body ||
    'Question unavailable';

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
          <Text style={{ color: colors.saffron, fontSize: 10, fontWeight: '900', flex: 1 }}>
            {paperTitle} • {index + 1}/{questions.length}
          </Text>
          <Pressable accessibilityRole="button" disabled={reporting} onPress={handleReport}>
            <Text style={{ color: colors.crimson, fontSize: 10, fontWeight: '800' }}>
              {reporting ? 'Reporting...' : '⚑ Report'}
            </Text>
          </Pressable>
        </View>
        {reportStatus ? (
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{reportStatus}</Text>
        ) : null}
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 20, marginTop: 8 }}>
          {body}
        </Text>
        {current.translations.en?.body && current.translations.ml?.body ? (
          <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18, marginTop: 4 }}>
            {language === 'ml' ? current.translations.en.body : current.translations.ml.body}
          </Text>
        ) : null}
        {current.options.map((opt) => {
          const isSelected = selectedKey === opt.key;
          const isCorrect = opt.key === current.correct_key;
          const label = opt.texts[language] || opt.texts.en || opt.texts.ml || opt.key;
          return (
            <Pressable
              key={opt.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setSelectedKey(opt.key)}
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
                {opt.key}. {label}
              </Text>
            </Pressable>
          );
        })}
        {selectedKey && current.explanations && current.explanations.length > 0 ? (
          <View style={{ marginTop: 12, padding: 12, borderRadius: radius.md, backgroundColor: colors.infoBg }}>
            <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800', marginBottom: 4 }}>
              Explanation
            </Text>
            <Text style={{ color: colors.text, fontSize: 12, lineHeight: 18 }}>
              {current.explanations.find((e) => e.lang === language)?.body ?? current.explanations[0].body}
            </Text>
          </View>
        ) : null}
      </Card>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Previous"
          variant="secondary"
          disabled={index === 0}
          onPress={() => {
            setIndex((v) => Math.max(0, v - 1));
            setSelectedKey(null);
            setReportStatus(null);
          }}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="Next"
          disabled={index >= questions.length - 1}
          onPress={() => {
            setIndex((v) => Math.min(questions.length - 1, v + 1));
            setSelectedKey(null);
            setReportStatus(null);
          }}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
