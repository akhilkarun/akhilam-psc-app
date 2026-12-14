import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/StateViews';
import { AppHeader, LanguageToggle } from '../../../components/ui/AppPrimitives';
import { useReferenceData } from '../../../hooks/useReferenceData';
import { useTranslation } from '../../../i18n';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useAppTheme } from '../../../theme';
import type { ApiError } from '../../../types';
import { FormErrorMessage } from '../../auth/components/FormErrorMessage';
import { OnboardingFooter } from '../components/OnboardingFooter';
import { OnboardingStepBar } from '../components/OnboardingStepBar';
import { onboardingApiService } from '../services/onboardingApiService';

export function ChooseExamsScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { language, t } = useTranslation();
  const { examCategories, examinations, loading, error, reload } = useReferenceData();

  const selectedCategoryId = useOnboardingStore((state) => state.selectedCategoryId);
  const selectedExamIds = useOnboardingStore((state) => state.selectedExamIds);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const setExamSelection = useOnboardingStore((state) => state.setExamSelection);
  const toggleExamId = useOnboardingStore((state) => state.toggleExamId);
  const setPrimaryExamId = useOnboardingStore((state) => state.setPrimaryExamId);

  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  const categoryExams = useMemo(() => {
    if (!selectedCategoryId) return examinations;
    const matched = examinations.filter((exam) => exam.category_id === selectedCategoryId);
    return matched.length > 0 ? matched : examinations;
  }, [examinations, selectedCategoryId]);

  useEffect(() => {
    if (categoryExams.length === 0) return;
    const validIds = new Set(categoryExams.map((e) => e.id));
    const pruned = selectedExamIds.filter((id) => validIds.has(id));
    if (pruned.length !== selectedExamIds.length || pruned.length === 0) {
      if (pruned.length > 0) {
        setExamSelection(pruned, validIds.has(primaryExamId) ? primaryExamId : pruned[0]);
      } else {
        setExamSelection([categoryExams[0].id], categoryExams[0].id);
      }
    }
  }, [categoryExams, primaryExamId, selectedExamIds, setExamSelection]);

  const availableLevels = useMemo(() => {
    const set = new Set<string>();
    for (const exam of categoryExams) {
      if (exam.level) set.add(exam.level);
    }
    return Array.from(set);
  }, [categoryExams]);

  const filteredExams = useMemo(
    () => categoryExams.filter((exam) => levelFilter === 'ALL' || exam.level === levelFilter),
    [categoryExams, levelFilter],
  );

  const selectedCategory = examCategories.find((c) => c.id === selectedCategoryId);

  const handleToggle = (examId: string) => {
    setErrorMsg(undefined);
    const alreadySelected = selectedExamIds.includes(examId);
    const ok = toggleExamId(examId);
    if (!ok) {
      setErrorMsg(
        alreadySelected
          ? t('onboarding.keepOneTargetError')
          : 'You can select up to 5 target exams.',
      );
    }
  };

  const handleSaveAndContinue = async () => {
    if (submittingRef.current || saving) return;
    if (selectedExamIds.length === 0) {
      setErrorMsg(t('onboarding.keepOneTargetError'));
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    setErrorMsg(undefined);
    try {
      await onboardingApiService.syncExamTargets({
        categoryId: selectedCategoryId || undefined,
        examIds: selectedExamIds,
        primaryExamId: primaryExamId || selectedExamIds[0],
      });
      router.push('/onboarding/goals' as Href);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.fieldErrors?.exam_ids?.[0] ?? apiErr.message ?? t('onboarding.saveTargetsError'));
    } finally {
      setSaving(false);
      submittingRef.current = false;
    }
  };

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F7F9FC' }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />

      <AppHeader
        title="Choose Target Exams"
        subtitle={
          selectedCategory
            ? language === 'ml'
              ? selectedCategory.name_ml || selectedCategory.name_en
              : selectedCategory.name_en
            : 'Select your target examinations'
        }
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      <OnboardingStepBar step={2} hint={t('onboarding.chooseExamsHint')} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          gap: spacing.sm,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? <FormErrorMessage message={errorMsg} /> : null}

        {availableLevels.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.filterRow}>
            {['ALL', ...availableLevels].map((lvl) => {
              const active = levelFilter === lvl;
              return (
                <Pressable
                  key={lvl}
                  accessibilityRole="button"
                  onPress={() => setLevelFilter(lvl)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? colors.onPrimary : colors.text,
                      fontSize: 12,
                      fontWeight: '700',
                    }}
                  >
                    {lvl === 'ALL' ? 'All' : lvl.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {loading && examinations.length === 0 ? (
          <LoadingState message="Loading examinations..." />
        ) : error && examinations.length === 0 ? (
          <ErrorState title="Unable to load examinations" message={error} onRetry={reload} />
        ) : filteredExams.length === 0 ? (
          <EmptyState
            title="No examinations available"
            description="No examinations matched your current selection."
            actionLabel="Show All"
            onAction={() => setLevelFilter('ALL')}
          />
        ) : (
          filteredExams.map((exam) => {
            const isSelected = selectedExamIds.includes(exam.id);
            const isPrimary = primaryExamId === exam.id;
            const title = language === 'ml' ? (exam.name_ml || exam.name_en) : exam.name_en;
            const secondaryTitle = language === 'ml' ? exam.name_en : exam.name_ml;
            const levelText = exam.level ? `${exam.level.toUpperCase()} LEVEL` : 'KERALA PSC';
            const isDegree = exam.level?.toLowerCase().includes('degree');

            return (
              <Pressable
                key={exam.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                onPress={() => handleToggle(exam.id)}
                style={[
                  styles.examCard,
                  {
                    backgroundColor: colors.surface,
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? '#17105F' : colors.border,
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    gap: 8,
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 6,
                        backgroundColor: isDegree ? '#17105F' : '#0D9488',
                      }}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>{levelText}</Text>
                    </View>
                    {exam.short_name ? (
                      <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '600' }}>
                        {exam.short_name}
                      </Text>
                    ) : null}
                  </View>

                  {isSelected ? (
                    <View
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 999,
                        backgroundColor: colors.successBg,
                        borderWidth: 1,
                        borderColor: colors.successBorder,
                      }}
                    >
                      <Text style={{ color: colors.emerald, fontSize: 10, fontWeight: '800' }}>✓ Target Added</Text>
                    </View>
                  ) : null}
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{title}</Text>
                    {secondaryTitle ? (
                      <Text style={{ color: colors.secondary, fontSize: 11 }}>{secondaryTitle}</Text>
                    ) : null}
                    <Text style={{ color: '#0D9488', fontSize: 11, fontWeight: '700', marginTop: 2 }}>
                      {exam.questions_count ? `${exam.questions_count} Qs` : '100 Qs'}
                      {exam.duration_minutes ? ` • ${exam.duration_minutes} min` : ' • 75 min'}
                    </Text>
                  </View>

                  {isSelected ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setPrimaryExamId(exam.id)}
                      style={[
                        styles.primaryBadge,
                        {
                          backgroundColor: isPrimary ? '#FFF7ED' : dark ? colors.slate100 : '#F1F5F9',
                          borderWidth: 1,
                          borderColor: isPrimary ? '#F97316' : colors.border,
                          paddingVertical: 8,
                          paddingHorizontal: 12,
                          borderRadius: 10,
                        },
                      ]}
                    >
                      <Text style={{ color: isPrimary ? '#EA580C' : colors.text, fontSize: 11, fontWeight: '800' }}>
                        {isPrimary ? '★ Primary' : 'Set Primary'}
                      </Text>
                    </Pressable>
                  ) : (
                    <View
                      style={{
                        borderWidth: 1.5,
                        borderColor: '#0D9488',
                        borderRadius: 10,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                      }}
                    >
                      <Text style={{ color: '#0D9488', fontSize: 11, fontWeight: '800' }}>+ Add Target</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <OnboardingFooter
        summaryLabel="Selected Exams"
        summaryValue={`${selectedExamIds.length} selected`}
        buttonLabel="Save & Continue"
        loading={saving}
        disabled={saving || selectedExamIds.length === 0}
        onPress={handleSaveAndContinue}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  filterRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  filterChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  examCard: {
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
