import { useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { FormErrorMessage } from '../auth/components/FormErrorMessage';
import { onboardingApiService } from '../onboarding/services/onboardingApiService';

export function ExamCategoriesScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const { examCategories, examinations, loading, error, reload } = useReferenceData();

  const selectedExamIds = useOnboardingStore((state) => state.selectedExamIds);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const setExamSelection = useOnboardingStore((state) => state.setExamSelection);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [saving, setSaving] = useState(false);
  const [statusError, setStatusError] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  const filteredExams = useMemo(() => {
    if (selectedCategoryId === 'ALL') return examinations;
    return examinations.filter((exam) => exam.category_id === selectedCategoryId);
  }, [examinations, selectedCategoryId]);

  const myTargetExams = useMemo(
    () => examinations.filter((exam) => selectedExamIds.includes(exam.id)),
    [examinations, selectedExamIds],
  );

  const syncTargets = async (nextIds: string[], nextPrimary: string) => {
    if (submittingRef.current || saving) return;
    if (nextIds.length === 0) {
      setStatusError('Keep at least one target exam selected.');
      return;
    }

    const prevIds = [...selectedExamIds];
    const prevPrimary = primaryExamId;
    setStatusError(undefined);
    setExamSelection(nextIds, nextPrimary);
    submittingRef.current = true;
    setSaving(true);
    try {
      await onboardingApiService.syncExamTargets({
        examIds: nextIds,
        primaryExamId: nextPrimary,
      });
    } catch (err) {
      setExamSelection(prevIds, prevPrimary);
      setStatusError((err as ApiError).message ?? 'Unable to update target exams.');
    } finally {
      setSaving(false);
      submittingRef.current = false;
    }
  };

  const handleToggleTarget = (examId: string) => {
    const exists = selectedExamIds.includes(examId);
    if (exists) {
      if (selectedExamIds.length <= 1) {
        setStatusError('Keep at least one target exam selected.');
        return;
      }
      const nextIds = selectedExamIds.filter((id) => id !== examId);
      const nextPrimary = primaryExamId === examId ? nextIds[0] : primaryExamId;
      void syncTargets(nextIds, nextPrimary);
      return;
    }

    if (selectedExamIds.length >= 5) {
      setStatusError('You can select up to 5 target exams.');
      return;
    }
    const nextIds = [...selectedExamIds, examId];
    const nextPrimary = primaryExamId || examId;
    void syncTargets(nextIds, nextPrimary);
  };

  if (loading && examinations.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading examinations..." />
      </View>
    );
  }

  if (error && examinations.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Unable to load examinations" message={error} onRetry={reload} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
    >
      {statusError ? <FormErrorMessage message={statusError} /> : null}

      {myTargetExams.length > 0 ? (
        <Card style={{ gap: 8 }}>
          <View style={styles.rowBetween}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>
              My Target Exams ({myTargetExams.length}/5)
            </Text>
            <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.infoBg }}>
              <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>{saving ? 'Saving...' : 'Active'}</Text>
            </View>
          </View>
          {myTargetExams.map((exam) => {
            const isPrimary = primaryExamId === exam.id;
            const title = language === 'ml' ? exam.name_ml || exam.name_en : exam.name_en;
            return (
              <View
                key={`target-${exam.id}`}
                style={[
                  styles.targetRow,
                  {
                    borderColor: isPrimary ? colors.primary : colors.border,
                    backgroundColor: colors.slate100,
                  },
                ]}
              >
                <Pressable
                  style={{ flex: 1 }}
                  onPress={() => router.push(`/exams/${exam.id}` as Href)}
                >
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{title}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>
                    {isPrimary ? 'Primary Exam • Tap for Pattern & Syllabus' : 'Tap for Pattern & Syllabus'}
                  </Text>
                </Pressable>
                {!isPrimary ? (
                  <Pressable
                    disabled={saving}
                    onPress={() => void syncTargets(selectedExamIds, exam.id)}
                    style={[styles.miniBtn, { borderColor: colors.primary }]}
                  >
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>Set Primary</Text>
                  </Pressable>
                ) : (
                  <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.successBg }}>
                    <Text style={{ color: colors.emerald, fontSize: 10, fontWeight: '800' }}>Primary</Text>
                  </View>
                )}
              </View>
            );
          })}
        </Card>
      ) : null}

      <Pressable
        onPress={() => router.push('/exams/compare' as Href)}
        style={[styles.linkBtn, { borderColor: colors.primary, backgroundColor: colors.infoBg, alignItems: 'center', paddingVertical: 10 }]}
      >
        <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>Compare Competitive Exams →</Text>
      </Pressable>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.chipRow}>
        <Pressable
          onPress={() => setSelectedCategoryId('ALL')}
          style={[
            styles.chip,
            {
              backgroundColor: selectedCategoryId === 'ALL' ? colors.primary : colors.surface,
              borderColor: selectedCategoryId === 'ALL' ? colors.primary : colors.border,
            },
          ]}
        >
          <Text style={{ color: selectedCategoryId === 'ALL' ? colors.onPrimary : colors.text, fontSize: 12, fontWeight: '700' }}>
            All ({examinations.length})
          </Text>
        </Pressable>
        {examCategories.map((cat) => {
          const active = selectedCategoryId === cat.id;
          const label = language === 'ml' ? cat.name_ml || cat.name_en : cat.name_en;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategoryId(cat.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={{ color: active ? colors.onPrimary : colors.text, fontSize: 12, fontWeight: '700' }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filteredExams.length === 0 ? (
        <EmptyState
          title="No examinations available"
          description="No published examinations matched this category."
          actionLabel="Show All"
          onAction={() => setSelectedCategoryId('ALL')}
        />
      ) : (
        filteredExams.map((exam, idx) => {
          const isSelected = selectedExamIds.includes(exam.id);
          const isPrimary = primaryExamId === exam.id;
          const accent = idx % 3 === 0 ? colors.primary : idx % 3 === 1 ? colors.saffron : colors.emerald;
          const title = language === 'ml' ? exam.name_ml || exam.name_en : exam.name_en;
          return (
            <Card key={exam.id} style={{ borderLeftWidth: 4, borderLeftColor: accent, gap: 8 }}>
              <View style={styles.rowBetween}>
                <Pressable style={{ flex: 1 }} onPress={() => router.push(`/exams/${exam.id}` as Href)}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 2 }}>
                    {exam.level ? `${exam.level.toUpperCase()} • ` : ''}
                    {exam.duration_minutes ? `${exam.duration_minutes} mins` : 'PSC Examination'}
                  </Text>
                </Pressable>
                <Pressable
                  disabled={saving}
                  onPress={() => handleToggleTarget(exam.id)}
                  style={[
                    styles.miniBtn,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surface,
                      borderColor: colors.primary,
                    },
                  ]}
                >
                  <Text style={{ color: isSelected ? colors.onPrimary : colors.primary, fontSize: 11, fontWeight: '800' }}>
                    {isPrimary ? 'Primary' : isSelected ? 'Selected' : '+ Add'}
                  </Text>
                </Pressable>
              </View>
              <View style={styles.actionRow}>
                <Pressable
                  onPress={() => router.push(`/exams/${exam.id}` as Href)}
                  style={[styles.linkBtn, { borderColor: colors.border }]}
                >
                  <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '700' }}>Pattern & Details</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push({ pathname: '/D7', params: { examId: exam.id } } as Href)}
                  style={[styles.linkBtn, { borderColor: colors.border }]}
                >
                  <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '700' }}>Syllabus Tree →</Text>
                </Pressable>
              </View>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  miniBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  linkBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
});
