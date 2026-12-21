import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { Check, Search, Star } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/StateViews';
import { useReferenceData } from '../../../hooks/useReferenceData';
import { useTranslation } from '../../../i18n';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useAppTheme } from '../../../theme';
import type { ApiError } from '../../../types';
import { FormErrorMessage } from '../../auth/components/FormErrorMessage';
import { OnboardingShell } from '../components/OnboardingShell';
import { onboardingApiService } from '../services/onboardingApiService';

export function ChooseExamsScreen() {
  const router = useRouter();
  const { dark, colors } = useAppTheme();
  const { language, t } = useTranslation();
  const { examCategories, examinations, loading, error, reload } = useReferenceData();

  const selectedDomainSlugs = useOnboardingStore((state) => state.selectedDomainSlugs);
  const selectedCategoryId = useOnboardingStore((state) => state.selectedCategoryId);
  const selectedExamIds = useOnboardingStore((state) => state.selectedExamIds);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const setExamSelection = useOnboardingStore((state) => state.setExamSelection);
  const toggleExamId = useOnboardingStore((state) => state.toggleExamId);
  const setPrimaryExamId = useOnboardingStore((state) => state.setPrimaryExamId);
  const markStepCompleted = useOnboardingStore((state) => state.markStepCompleted);

  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  const domainCategoryIds = useMemo(() => {
    if (selectedDomainSlugs.length === 0) return null;
    const matchedIds = examCategories
      .filter((c) => !c.domain_slug || selectedDomainSlugs.includes(c.domain_slug))
      .map((c) => c.id);
    return matchedIds.length > 0 ? new Set(matchedIds) : null;
  }, [examCategories, selectedDomainSlugs]);

  const categoryExams = useMemo(() => {
    let scoped = examinations;
    if (domainCategoryIds) {
      const domainMatched = scoped.filter((exam) => exam.category_id && domainCategoryIds.has(exam.category_id));
      if (domainMatched.length > 0) {
        scoped = domainMatched;
      }
    }
    if (selectedCategoryId && (!domainCategoryIds || domainCategoryIds.has(selectedCategoryId))) {
      const matched = scoped.filter((exam) => exam.category_id === selectedCategoryId);
      if (matched.length > 0) {
        return matched;
      }
    }
    return scoped;
  }, [domainCategoryIds, examinations, selectedCategoryId]);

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

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categoryExams.filter((exam) => {
      if (levelFilter !== 'ALL' && exam.level !== levelFilter) return false;
      if (!q) return true;
      return (
        exam.name_en.toLowerCase().includes(q) ||
        (exam.name_ml ?? '').toLowerCase().includes(q) ||
        (exam.short_code ?? '').toLowerCase().includes(q)
      );
    });
  }, [categoryExams, levelFilter, searchQuery]);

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
        categoryId:
          selectedCategoryId && (!domainCategoryIds || domainCategoryIds.has(selectedCategoryId))
            ? selectedCategoryId
            : undefined,
        examIds: selectedExamIds,
        primaryExamId: primaryExamId || selectedExamIds[0],
      });
      markStepCompleted('target_exams');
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
    <OnboardingShell
      step={2}
      totalSteps={9}
      onBack={() => router.back()}
      kicker={language === 'ml' ? 'ഘട്ടം 2 · ഉപ-പരീക്ഷകൾ' : 'Step 2 · Sub-Exams'}
      title={language === 'ml' ? 'ഉപ-പരീക്ഷകൾ തിരഞ്ഞെടുക്കുക' : 'Select sub-exams'}
      subtitle={
        language === 'ml'
          ? 'നിങ്ങൾ തയ്യാറെടുക്കുന്ന പരീക്ഷകൾ തിരഞ്ഞെടുക്കൂ.'
          : 'Choose the specific exams you are preparing for (up to 5).'
      }
      ctaLabel={
        saving
          ? language === 'ml'
            ? 'സേവ് ചെയ്യുന്നു...'
            : 'Saving...'
          : language === 'ml'
            ? `തുടരുക (${selectedExamIds.length}) →`
            : `Continue (${selectedExamIds.length}) →`
      }
      ctaDisabled={selectedExamIds.length === 0 || saving}
      secondaryCtaLabel={language === 'ml' ? 'മുൻപ്' : 'Back'}
      onSecondaryCtaPress={() => router.back()}
      onCtaPress={() => {
        handleSaveAndContinue().catch(() => undefined);
      }}
    >
      {errorMsg ? (
        <View style={{ marginBottom: 12 }}>
          <FormErrorMessage message={errorMsg} />
        </View>
      ) : null}

      <View
        style={[
          styles.searchWrap,
          {
            backgroundColor: dark ? colors.surface : '#FFFFFF',
            borderColor: dark ? colors.border : '#E2E8F0',
          },
        ]}
      >
        <Search size={18} color={colors.secondary} strokeWidth={2.1} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={
            language === 'ml'
              ? 'പരീക്ഷ തിരയുക (ഉദാ. LDC, Secretariat)'
              : 'Search sub-exams (e.g. LDC, Secretariat)'
          }
          placeholderTextColor={colors.secondary}
          style={[styles.searchInput, { color: colors.text }]}
        />
      </View>

      {availableLevels.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, marginBottom: 14 }}
          contentContainerStyle={{ gap: 8 }}
        >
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
                    backgroundColor: active
                      ? '#109CB0'
                      : dark
                        ? colors.surface
                        : '#FFFFFF',
                    borderColor: active
                      ? '#109CB0'
                      : dark
                        ? colors.border
                        : '#DCE3EC',
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '700' }}>
                  {lvl === 'ALL' ? (language === 'ml' ? 'എല്ലാം' : 'All') : lvl.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {loading && categoryExams.length === 0 ? (
        <LoadingState message="Loading examinations..." />
      ) : error && categoryExams.length === 0 ? (
        <ErrorState title="Unable to load exams" message={error} onRetry={reload} />
      ) : filteredExams.length === 0 ? (
        <EmptyState
          title="No sub-exams match your filter"
          description="Try clearing the search or selecting another exam domain."
          actionLabel="Reset Filter"
          onAction={() => {
            setSearchQuery('');
            setLevelFilter('ALL');
          }}
        />
      ) : (
        <View style={styles.grid}>
          {filteredExams.map((exam) => {
            const isSelected = selectedExamIds.includes(exam.id);
            const isPrimary = primaryExamId === exam.id;
            const title = language === 'ml' ? exam.name_ml || exam.name_en : exam.name_en;
            const badge = exam.short_code ?? exam.slug.slice(0, 6).toUpperCase();
            const qCount = exam.questions_count ?? exam.total_questions ?? 100;
            const mins = exam.duration_minutes ?? 90;

            return (
              <Pressable
                key={exam.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                onPress={() => handleToggle(exam.id)}
                style={({ pressed }) => [
                  styles.examCard,
                  {
                    backgroundColor: isSelected
                      ? dark
                        ? '#1B254B'
                        : '#EBF2FF'
                      : dark
                        ? colors.surface
                        : '#FFFFFF',
                    borderColor: isSelected
                      ? '#17105F'
                      : dark
                        ? colors.border
                        : '#E2E8F0',
                    borderWidth: isSelected ? 2 : 1,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.tagBadge, { backgroundColor: isSelected ? '#17105F' : '#109CB0' }]}>
                    <Text style={styles.tagText} numberOfLines={1}>
                      {badge}
                    </Text>
                  </View>

                  <View style={styles.cardActions}>
                    {isSelected ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Set as primary exam"
                        hitSlop={6}
                        onPress={() => setPrimaryExamId(exam.id)}
                        style={[
                          styles.primaryStar,
                          { backgroundColor: isPrimary ? '#FF8200' : 'rgba(23,16,95,0.12)' },
                        ]}
                      >
                        <Star
                          size={12}
                          color={isPrimary ? '#FFFFFF' : '#17105F'}
                          fill={isPrimary ? '#FFFFFF' : 'none'}
                        />
                      </Pressable>
                    ) : null}
                    {isSelected ? (
                      <View style={styles.checkCircle}>
                        <Check size={12} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    ) : null}
                  </View>
                </View>

                <Text style={[styles.examTitle, { color: dark ? colors.text : '#17105F' }]} numberOfLines={2}>
                  {title}
                </Text>

                <Text style={[styles.examMeta, { color: colors.secondary }]}>
                  {qCount} Qs · {mins} min{isPrimary ? ' · ★ Primary' : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '500',
  },
  filterChip: {
    borderRadius: 99,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  examCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
    minHeight: 136,
    borderRadius: 18,
    padding: 14,
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  tagBadge: {
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 5,
    maxWidth: 92,
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  primaryStar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#17105F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  examTitle: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '800',
  },
  examMeta: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
