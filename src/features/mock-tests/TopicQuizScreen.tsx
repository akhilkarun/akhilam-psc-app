import { useCallback, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { Card, AppHeader, LanguageToggle, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { AppShell } from '../../layouts/AppShell';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  type GeneratedTopicQuiz,
  topicQuizApiService,
  type TopicQuizResult,
} from './services/topicQuizApiService';

const COUNTS = [5, 10, 15, 20] as const;
const DIFFICULTIES = [
  { label: 'Any', value: undefined },
  { label: 'Easy', value: 1 as const },
  { label: 'Medium', value: 2 as const },
  { label: 'Hard', value: 3 as const },
] as const;

export function TopicQuizScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const { examinations } = useReferenceData();
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);

  const [selectedExamId, setSelectedExamId] = useState<string>(primaryExamId || '');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | undefined>(undefined);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [quiz, setQuiz] = useState<GeneratedTopicQuiz | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TopicQuizResult | null>(null);
  const busyRef = useRef(false);
  const startedAtRef = useRef<number>(Date.now());

  const handleGenerate = async () => {
    if (busyRef.current || generating) return;
    busyRef.current = true;
    setGenerating(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const generated = await topicQuizApiService.generate({
        ...(selectedExamId ? { examination_id: selectedExamId } : {}),
        ...(difficulty ? { difficulty } : {}),
        question_count: questionCount,
        duration_sec: questionCount * 60,
      });
      setQuiz(generated);
      setIndex(0);
      setAnswers({});
      startedAtRef.current = Date.now();
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'No matching questions available for this filter.');
    } finally {
      setGenerating(false);
      busyRef.current = false;
    }
  };

  const handleSubmit = async () => {
    if (!quiz || busyRef.current || submitting) return;
    busyRef.current = true;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const elapsedMs = Math.max(1000, Date.now() - startedAtRef.current);
      const formatted = quiz.questions.map((q) => ({
        question_id: q.question_id,
        selected_key: answers[q.question_id] ?? null,
      }));
      const res = await topicQuizApiService.submit(quiz.quiz_id, {
        time_taken_ms: elapsedMs,
        answers: formatted,
      });
      setResult(res);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to submit quiz.');
    } finally {
      setSubmitting(false);
      busyRef.current = false;
    }
  };

  const confirmLeaveQuiz = useCallback(() => {
    if (quiz && !result && !submitting) {
      Alert.alert(
        'Leave Topic Quiz?',
        'Your current drill progress will be lost if you leave now.',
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
      title="Custom Topic Quiz"
      subtitle={quiz ? `Question ${index + 1} of ${quiz.questions.length}` : 'Configure & Drill'}
      onBack={confirmLeaveQuiz}
      right={<LanguageToggle />}
    />
  );

  if (result) {
    return (
      <AppShell currentScreen="F1" hideNav header={header}>
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
          <Card style={{ backgroundColor: colors.primary, borderWidth: 0, alignItems: 'center', gap: 6 }}>
            <Text style={{ color: '#FCD34D', fontSize: 10, fontWeight: '900' }}>DRILL COMPLETE</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '900' }}>
              {result.correct_count} Correct • {result.wrong_count} Wrong
            </Text>
            {result.accuracy_pct !== undefined ? (
              <Text style={{ color: '#DBEAFE', fontSize: 12, fontWeight: '800' }}>
                Accuracy: {Number(result.accuracy_pct).toFixed(1)}%
              </Text>
            ) : null}
          </Card>
          <PrimaryButton
            label="Build Another Quiz"
            onPress={() => {
              setQuiz(null);
              setResult(null);
            }}
          />
        </ScrollView>
      </AppShell>
    );
  }

  if (quiz && quiz.questions.length > 0) {
    const current = quiz.questions[index];
    const body =
      current.translations[language]?.body ||
      current.translations.en?.body ||
      current.translations.ml?.body ||
      'Question unavailable';
    const selectedKey = answers[current.question_id];

    return (
      <AppShell currentScreen="F1" hideNav header={header}>
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
          {errorMsg ? (
            <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{errorMsg}</Text>
          ) : null}
          <Card style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800', lineHeight: 21 }}>{body}</Text>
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
                    borderColor: isSelected ? colors.primary : colors.border,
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
              disabled={index >= quiz.questions.length - 1}
              onPress={() => setIndex((v) => Math.min(quiz.questions.length - 1, v + 1))}
              style={{ flex: 1 }}
            />
          </View>

          <PrimaryButton
            label={submitting ? 'Submitting...' : 'Submit Drill Quiz'}
            disabled={submitting}
            onPress={handleSubmit}
          />
        </ScrollView>
      </AppShell>
    );
  }

  return (
    <AppShell currentScreen="F1" hideNav header={header}>
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
        {errorMsg ? (
          <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{errorMsg}</Text>
        ) : null}

        <Card style={{ gap: 8 }}>
          <SectionTitle>Target Examination (Optional)</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
            <Pressable
              onPress={() => setSelectedExamId('')}
              style={{
                borderWidth: 1,
                borderColor: !selectedExamId ? colors.primary : colors.border,
                backgroundColor: !selectedExamId ? colors.infoBg : colors.surface,
                borderRadius: radius.md,
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800' }}>All Active Exams</Text>
            </Pressable>
            {examinations.map((exam) => {
              const active = selectedExamId === exam.id;
              return (
                <Pressable
                  key={exam.id}
                  onPress={() => setSelectedExamId(exam.id)}
                  style={{
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.infoBg : colors.surface,
                    borderRadius: radius.md,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                  }}
                >
                  <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800' }}>
                    {exam.short_name || exam.name_en}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionTitle>Question Count</SectionTitle>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {COUNTS.map((cnt) => {
              const active = questionCount === cnt;
              return (
                <Pressable
                  key={cnt}
                  onPress={() => setQuestionCount(cnt)}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    paddingVertical: 10,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.infoBg : colors.surface,
                  }}
                >
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>{cnt} Qs</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionTitle>Difficulty</SectionTitle>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {DIFFICULTIES.map((diff) => {
              const active = difficulty === diff.value;
              return (
                <Pressable
                  key={diff.label}
                  onPress={() => setDifficulty(diff.value)}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    paddingVertical: 10,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: active ? colors.saffron : colors.border,
                    backgroundColor: active ? colors.warningBg : colors.surface,
                  }}
                >
                  <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800' }}>{diff.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <PrimaryButton
          label={generating ? 'Generating Quiz...' : 'Start Custom Topic Quiz'}
          disabled={generating}
          onPress={handleGenerate}
        />
      </ScrollView>
    </AppShell>
  );
}
