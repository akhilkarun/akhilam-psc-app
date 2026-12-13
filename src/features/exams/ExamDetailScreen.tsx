import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type ExaminationDetail } from './services/catalogApiService';

export function ExamDetailScreen({ examId }: { examId: string }) {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [detail, setDetail] = useState<ExaminationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!examId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchExaminationDetail(examId);
      setDetail(data);
    } catch (err) {
      setError((err as ApiError).message ?? 'Unable to load examination details.');
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    void load();
  }, [load]);

  const title = detail
    ? language === 'ml'
      ? detail.name_ml || detail.name_en
      : detail.name_en
    : 'Exam Detail & Pattern';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={title}
        subtitle={detail?.short_code ?? 'Examination Pattern'}
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      {loading && !detail ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading exam pattern..." />
        </View>
      ) : error && !detail ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unable to load exam pattern" message={error} onRetry={() => void load()} />
        </View>
      ) : !detail ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <EmptyState title="Exam not found" description="This examination is not available." actionLabel="Back" onAction={() => router.back()} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        >
          <View style={[styles.hero, { backgroundColor: colors.primary }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.saffron }}>
                <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>{detail.short_code ?? 'KPSC'}</Text>
              </View>
              {detail.user?.enrolled ? (
                <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.emerald }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>Target Exam</Text>
                </View>
              ) : null}
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800' }}>{title}</Text>
            {detail.department ? (
              <Text style={{ color: '#DCE3EC', fontSize: 12 }}>{detail.department}</Text>
            ) : null}
            <Text style={{ color: '#E2E8F0', fontSize: 12, fontWeight: '600' }}>
              {detail.pattern.total_questions} Questions • {detail.pattern.duration_minutes} Minutes • -
              {detail.pattern.negative_ratio} Negative Marking
            </Text>
          </View>

          <View style={styles.actionGrid}>
            <Pressable
              style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push({ pathname: '/D7', params: { examId: detail.id } } as Href)}
            >
              <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '800' }}>View Syllabus Tree</Text>
              <Text style={{ color: colors.secondary, fontSize: 11 }}>Subjects, Chapters & Topics</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, { backgroundColor: colors.infoBg, borderColor: colors.cobalt }]}
              onPress={() => router.push('/E1' as Href)}
            >
              <Text style={{ color: colors.cobalt, fontSize: 13, fontWeight: '800' }}>PYQ Question Papers</Text>
              <Text style={{ color: colors.secondary, fontSize: 11 }}>
                {detail.counts?.pyq_papers ?? 0} verified papers
              </Text>
            </Pressable>
          </View>

          <Card style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>Subject-wise Weightage</Text>
            {detail.pattern.sections && detail.pattern.sections.length > 0 ? (
              detail.pattern.sections.map((section, idx) => (
                <View key={`sec-${idx}`} style={[styles.sectionRow, { borderBottomColor: colors.border }]}>
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: '600', flex: 1 }}>
                    {section.subject ?? section.name ?? `Section ${idx + 1}`}
                  </Text>
                  <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>
                    {section.marks ?? section.questions ?? '-'} Marks
                  </Text>
                </View>
              ))
            ) : (
              <Text style={{ color: colors.secondary, fontSize: 12 }}>
                Standard {detail.pattern.total_questions}-question OMR pattern ({detail.pattern.marks_per_question} mark each).
              </Text>
            )}
          </Card>

          <Pressable
            style={[styles.primaryCta, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/G1' as Href)}
          >
            <Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '800' }}>
              Practice Mock Exams →
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 2,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  primaryCta: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
});
