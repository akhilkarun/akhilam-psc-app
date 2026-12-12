import { useEffect, useRef, useState } from 'react';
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

export function ChooseExamTypeScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { language, t } = useTranslation();
  const { examCategories, loading, error, reload } = useReferenceData();

  const selectedCategoryId = useOnboardingStore((state) => state.selectedCategoryId);
  const setSelectedCategoryId = useOnboardingStore((state) => state.setSelectedCategoryId);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!selectedCategoryId && examCategories.length > 0) {
      setSelectedCategoryId(examCategories[0].id);
    }
  }, [examCategories, selectedCategoryId, setSelectedCategoryId]);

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
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          gap: spacing.sm,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? <FormErrorMessage message={errorMsg} /> : null}

        {loading && examCategories.length === 0 ? (
          <LoadingState message="Loading exam categories..." />
        ) : error && examCategories.length === 0 ? (
          <ErrorState title="Unable to load categories" message={error} onRetry={reload} />
        ) : examCategories.length === 0 ? (
          <EmptyState
            title="No exam categories available"
            description="No active exam categories were returned by the server."
            actionLabel="Retry"
            onAction={reload}
          />
        ) : (
          <View style={styles.grid}>
            {examCategories.map((category) => {
              const isSelected = category.id === selectedCategoryId;
              const title = language === 'ml' ? (category.name_ml || category.name_en) : category.name_en;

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
                      borderColor: isSelected ? colors.primary : dark ? colors.border : '#DCE3EC',
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.tileTitle, { color: colors.text }]}>{title}</Text>
                  <Text style={[styles.tileSub, { color: colors.secondary }]}>
                    {category.level.toUpperCase()} {category.exam_count ? `• ${category.exam_count} exams` : ''}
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
          examCategories.find((c) => c.id === selectedCategoryId)?.name_en ?? 'None'
        }
        buttonLabel="Continue to Exams"
        loading={saving}
        disabled={saving || !selectedCategoryId}
        onPress={handleNext}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  grid: { gap: 10 },
  tile: {
    borderRadius: 14,
    padding: 16,
    gap: 4,
  },
  tileTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  tileSub: {
    fontSize: 12,
    fontWeight: '600',
  },
});
