import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { dailyQuizApiService, type DailyQuizToday } from './services/dailyQuizApiService';
import { mockExamApiService, type MockExamSummary } from './services/mockExamApiService';
import { formatNegativeMark } from './utils/examScoring';

export function MockTestHubScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [exams, setExams] = useState<MockExamSummary[]>([]);
  const [dailyQuiz, setDailyQuiz] = useState<DailyQuizToday | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMocks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, daily] = await Promise.all([
        mockExamApiService.fetchMockExams(),
        dailyQuizApiService.fetchToday().catch(() => null),
      ]);
      setExams(list);
      setDailyQuiz(daily);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load mock exams.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMocks().catch(() => undefined);
  }, [loadMocks]);

  if (loading && exams.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading mock exams..." />
      </View>
    );
  }

  if (error && exams.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Mock Exams Unavailable" message={error} onRetry={loadMocks} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadMocks} />}
    >
      <PrimaryButton
        label="Mock History"
        variant="secondary"
        onPress={() => router.push(screenHref('G23'))}
      />

      {dailyQuiz?.available && dailyQuiz.quiz ? (
        <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.saffron, gap: 6 }}>
          <Text style={{ color: colors.saffron, fontSize: 9, fontWeight: '900' }}>TODAY’S DAILY QUIZ</Text>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>
            {(language === 'ml' ? dailyQuiz.quiz.title_ml || dailyQuiz.quiz.title_en : dailyQuiz.quiz.title_en || dailyQuiz.quiz.title_ml) ?? 'Daily Quiz'}
          </Text>
          <Text style={{ color: colors.secondary, fontSize: 11 }}>
            {dailyQuiz.quiz.question_count} Qs • {Math.round(dailyQuiz.quiz.duration_sec / 60)} Mins
          </Text>
          <PrimaryButton
            label={dailyQuiz.quiz.already_attempted ? 'View Daily Quiz Result' : 'Start Daily Quiz'}
            onPress={() => router.push('/daily-quiz' as Href)}
          />
        </Card>
      ) : null}

      {exams.length === 0 ? (
        <EmptyState
          title="No mock exams available"
          description="Published mock exams will appear here."
          actionLabel="Refresh"
          onAction={loadMocks}
        />
      ) : (
        exams.map((mock) => {
          const title = (language === 'ml' ? mock.title_ml || mock.title_en : mock.title_en || mock.title_ml) ?? 'Mock Exam';
          return (
            <Card key={mock.id} style={{ borderLeftWidth: 4, borderLeftColor: colors.primary, gap: 8 }}>
              <Text style={{ color: colors.saffron, fontSize: 9, fontWeight: '900' }}>
                {mock.is_ranked ? 'RANKED MOCK EXAM' : mock.type.toUpperCase()}
              </Text>
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>{title}</Text>
              <Text style={{ color: colors.secondary, fontSize: 11 }}>
                {mock.total_questions} Qs • {mock.duration_minutes} Mins • +{mock.marks_per_question} / {formatNegativeMark(mock.marks_per_question, mock.negative_ratio)}
              </Text>
              <PrimaryButton
                label="Start Full Exam"
                onPress={() => router.push({ pathname: '/G6', params: { mockId: mock.id } } as Href)}
              />
            </Card>
          );
        })
      )}

      <Card>
        <SectionTitle>Official OMR Instructions</SectionTitle>
        {[
          'Server-verified timer and scoring apply on submission.',
          'Negative marking is applied according to exam rules.',
          'Marked-for-review answers are evaluated if an option is selected.',
        ].map((rule) => (
          <Text key={rule} style={{ color: colors.secondary, fontSize: 11, marginTop: 8 }}>
            • {rule}
          </Text>
        ))}
      </Card>
    </ScrollView>
  );
}
