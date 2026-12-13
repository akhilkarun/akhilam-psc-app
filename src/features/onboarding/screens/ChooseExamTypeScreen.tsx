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

const TILE_ACCENTS = ['#17105F', '#0E7490', '#D97706', '#059669'] as const;

export function ChooseExamTypeScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { language, t } = useTranslation();
  const { examCategories, loading, error, reload } = useReferenceData();

  const selectedDomainSlug = useOnboardingStore((state) => state.selectedDomainSlug);
  const selectedCategoryId = useOnboardingStore((state) => state.selectedCategoryId);
  const setSelectedCategoryId = useOnboardingStore((state) => state.setSelectedCategoryId);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  const domainCategories = useMemo(() => {
    if (!selectedDomainSlug) return examCategories;
    const matched = examCategories.filter((c) => !c.domain_slug || c.domain_slug === selectedDomainSlug);
    return matched.length > 0 ? matched : examCategories;
  }, [examCategories, selectedDomainSlug]);

  useEffect(() => {
    if (domainCategories.length > 0 && !domainCategories.some((c) => c.id === selectedCategoryId)) {
      setSelectedCategoryId(domainCategories[0].id);
    }
  }, [domainCategories, selectedCategoryId, setSelectedCategoryId]);

  const handleNext = async () => {
    if (submittingRef.current || saving) return;
    if (!selectedCategoryId) {
      setErrorMsg(t('onboarding.saveMainTargetError'));
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    setErrorMsg(undefined);
    try {
      await onboardingApiService.saveMainExamCategory(selectedCategoryId);
      router.push('/onboarding/exams' as Href);
    } catch (err) {
      setErrorMsg((err as ApiError).message || t('onboarding.saveMainTargetError'));
    } finally {
      setSaving(false);
      submittingRef.current = false;
    }
  };

  const selectedCat = domainCategories.find((c) => c.id === selectedCategoryId);

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F7F9FC' }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />

      <AppHeader
        title={t('onboarding.chooseTypeTitle')}
        subtitle={t('onboarding.chooseTypeSubtitle')}
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      <OnboardingStepBar step={1} hint={t('onboarding.chooseTypeHint')} />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          gap: spacing.sm,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? <FormErrorMessage message={errorMsg} /> : null}

        {loading && domainCategories.length === 0 ? (
          <LoadingState message="Loading exam categories..." />
        ) : error && domainCategories.length === 0 ? (
          <ErrorState title="Unable to load categories" message={error} onRetry={reload} />
        ) : domainCategories.length === 0 ? (
          <EmptyState
            title="No exam categories available"
            description="No active exam categories were returned by the server."
            actionLabel="Retry"
            onAction={reload}
          />
        ) : (
          <View style={styles.grid}>
            {domainCategories.map((category, idx) => {
              const isSelected = category.id === selectedCategoryId;
              const title = language === 'ml' ? (category.name_ml || category.name_en) : category.name_en;
              const accent = TILE_ACCENTS[idx % TILE_ACCENTS.length];

              return (
                <Pressable
                  key={category.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={title}
                  onPress={() => {
                    setSelectedCategoryId(category.id);
                    setErrorMsg(undefined);
                  }}
                  style={({ pressed }) => [
                    styles.tile,
                    {
                      backgroundColor: colors.surface,
                      borderWidth: isSelected ? 2 : 1,
                      borderColor: isSelected ? '#17105F' : dark ? colors.border : '#DCE3EC',
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <View style={styles.tileTop}>
                    <View style={[styles.tagBadge, { backgroundColor: accent }]}>
                      <Text style={styles.tagText}>{category.level.toUpperCase()}</Text>
                    </View>
                    {isSelected ? (
                      <View style={styles.checkCircle}>
                        <Text style={styles.checkText}>✓</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.tileTitle, { color: colors.text }]} numberOfLines={2}>
                    {title}
                  </Text>
                  <Text style={[styles.tileSub, { color: '#0E7490' }]}>
                    {category.exam_count ? `${category.exam_count} exams` : category.slug}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <OnboardingFooter
        summaryLabel="Selected Category"
        summaryValue={
          selectedCat
            ? language === 'ml'
              ? selectedCat.name_ml || selectedCat.name_en
              : selectedCat.name_en
            : 'None'
        }
        buttonLabel="Next: choose exams →"
        loading={saving}
        disabled={saving || !selectedCategoryId}
        onPress={handleNext}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    width: '48%',
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  tileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#109CB0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  tileTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  tileSub: {
    fontSize: 11,
    fontWeight: '700',
  },
});
