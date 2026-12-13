import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type SyllabusSubject } from './services/catalogApiService';

export function SyllabusRoadmapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ examId?: string; categoryId?: string }>();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const { examinations } = useReferenceData();
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);

  const targetExam =
    examinations.find((e) => e.id === params.examId) ??
    examinations.find((e) => e.id === primaryExamId) ??
    examinations.find((e) => !params.categoryId || e.category_id === params.categoryId) ??
    examinations[0];

  const [subjects, setSubjects] = useState<SyllabusSubject[]>([]);
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [subjectId]: !(prev[subjectId] ?? true),
    }));
  };

  const loadSyllabus = useCallback(async () => {
    if (!targetExam?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchSyllabus(targetExam.id);
      setSubjects(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load syllabus.');
    } finally {
      setLoading(false);
    }
  }, [targetExam?.id]);

  useEffect(() => {
    loadSyllabus().catch(() => undefined);
  }, [loadSyllabus]);

  if (loading && subjects.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading syllabus & roadmap..." />
      </View>
    );
  }

  if (error && subjects.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Syllabus Unavailable" message={error} onRetry={loadSyllabus} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadSyllabus} />}
    >
      {targetExam ? (
        <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
          <Text style={{ color: '#DBEAFE', fontSize: 10, fontWeight: '800' }}>SYLLABUS ROADMAP</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginTop: 4 }}>
            {language === 'ml' ? (targetExam.name_ml || targetExam.name_en) : targetExam.name_en}
          </Text>
        </Card>
      ) : null}

      {subjects.length === 0 ? (
        <EmptyState
          title="No syllabus modules published"
          description="Syllabus details for this examination will appear once published."
          actionLabel="Browse Question Bank"
          onAction={() => router.push(screenHref('F1'))}
        />
      ) : (
        subjects.map((subject) => {
          const title = language === 'ml' ? (subject.name_ml || subject.name_en) : subject.name_en;
          const isExpanded = expandedSubjects[subject.id] ?? true;
          return (
            <Card key={subject.id} style={{ gap: 8 }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => toggleSubject(subject.id)}
                style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900', flex: 1 }}>
                  {isExpanded ? '▾ ' : '▸ '}
                  {title}
                </Text>
                {subject.weightage ? (
                  <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>
                    {subject.weightage} marks
                  </Text>
                ) : null}
              </Pressable>
              {isExpanded ? (subject.chapters ?? []).map((chapter) => (
                <View key={chapter.id} style={{ marginLeft: 6, gap: 4 }}>
                  <Text style={{ color: colors.cobalt, fontSize: 12, fontWeight: '800' }}>
                    {language === 'ml' ? (chapter.name_ml || chapter.name_en) : chapter.name_en}
                  </Text>
                  {(chapter.topics ?? []).map((topic) => (
                    <Pressable
                      key={topic.id}
                      accessibilityRole="button"
                      onPress={() => router.push(`/topics/${topic.id}` as Href)}
                      style={{ paddingVertical: 3 }}
                    >
                      <Text style={{ color: colors.secondary, fontSize: 12, marginLeft: 8 }}>
                        • {language === 'ml' ? (topic.name_ml || topic.name_en) : topic.name_en} →
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )) : null}
            </Card>
          );
        })
      )}

      <PrimaryButton label="Practice Questions" onPress={() => router.push(screenHref('F1'))} />
    </ScrollView>
  );
}
