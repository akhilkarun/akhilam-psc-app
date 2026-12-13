import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type SubjectItem } from '../exams/services/catalogApiService';

export function QuestionBankScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchSubjects(primaryExamId || undefined);
      setSubjects(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load subjects.');
    } finally {
      setLoading(false);
    }
  }, [primaryExamId]);

  useEffect(() => {
    loadSubjects().catch(() => undefined);
  }, [loadSubjects]);

  if (loading && subjects.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading question bank subjects..." />
      </View>
    );
  }

  if (error && subjects.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Question Bank Unavailable" message={error} onRetry={loadSubjects} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadSubjects} />}
    >
      <PrimaryButton
        label="Custom Topic Quiz Builder →"
        onPress={() => router.push('/topic-quiz' as Href)}
      />
      {subjects.length === 0 ? (
        <EmptyState
          title="No subjects available"
          description="No published subjects were found for this exam."
          actionLabel="Retry"
          onAction={loadSubjects}
        />
      ) : (
        subjects.map((subject) => {
          const title = language === 'ml' ? (subject.name_ml || subject.name_en) : subject.name_en;
          const firstTopic = subject.chapters?.[0]?.topics?.[0];
          return (
            <Pressable
              key={subject.id}
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: '/F5',
                  params: firstTopic ? { topicId: firstTopic.id, topicName: firstTopic.name_en } : {},
                } as Href)
              }
            >
              <Card style={{ gap: 6 }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{title}</Text>
                <Text style={{ color: colors.secondary, fontSize: 11 }}>
                  {subject.chapters?.length ?? subject.chapters_count ?? 0} chapters
                </Text>
                {(subject.chapters ?? []).slice(0, 2).map((ch) => (
                  <Text key={ch.id} style={{ color: colors.cobalt, fontSize: 11 }}>
                    • {language === 'ml' ? (ch.name_ml || ch.name_en) : ch.name_en}
                  </Text>
                ))}
              </Card>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}
