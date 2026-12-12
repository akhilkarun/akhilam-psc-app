import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type SyllabusNode } from './services/catalogApiService';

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

  const [nodes, setNodes] = useState<SyllabusNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSyllabus = useCallback(async () => {
    if (!targetExam?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchSyllabus(targetExam.id);
      setNodes(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load syllabus.');
    } finally {
      setLoading(false);
    }
  }, [targetExam?.id]);

  useEffect(() => {
    loadSyllabus().catch(() => undefined);
  }, [loadSyllabus]);

  if (loading && nodes.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading syllabus & roadmap..." />
      </View>
    );
  }

  if (error && nodes.length === 0) {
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

      {nodes.length === 0 ? (
        <EmptyState
          title="No syllabus modules published"
          description="Syllabus details for this examination will appear once published."
          actionLabel="Browse Question Bank"
          onAction={() => router.push(screenHref('F1'))}
        />
      ) : (
        nodes.map((node) => {
          const title = language === 'ml' ? (node.title_ml || node.title_en) : node.title_en;
          return (
            <Card key={node.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', flex: 1 }}>{title}</Text>
                {node.weightage ? (
                  <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>
                    {node.weightage} marks
                  </Text>
                ) : null}
              </View>
              {(node.children ?? []).map((child) => (
                <Text key={child.id} style={{ color: colors.secondary, fontSize: 11, marginLeft: 8 }}>
                  • {language === 'ml' ? (child.title_ml || child.title_en) : child.title_en}
                </Text>
              ))}
            </Card>
          );
        })
      )}

      <PrimaryButton label="Practice Questions" onPress={() => router.push(screenHref('F1'))} />
    </ScrollView>
  );
}
