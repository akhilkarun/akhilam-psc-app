import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useAppStore } from '../../store/appStore';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { FormErrorMessage } from '../auth/components/FormErrorMessage';
import { profileApiService } from '../profile/services/profileApiService';
import { onboardingApiService } from './services/onboardingApiService';

const DAILY_MINUTES_OPTIONS = [30, 60, 120, 180] as const;

export function OnboardingPreferencesScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const selectedCategoryId = useOnboardingStore((state) => state.selectedCategoryId);
  const setSelectedCategoryId = useOnboardingStore((state) => state.setSelectedCategoryId);
  const dailyGoalMinutes = useOnboardingStore((state) => state.dailyGoalMinutes);
  const setDailyGoalMinutes = useOnboardingStore((state) => state.setDailyGoalMinutes);

  const { examCategories, loading, error, reload } = useReferenceData();
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!selectedCategoryId && examCategories.length > 0) {
      setSelectedCategoryId(examCategories[0].id);
    }
  }, [examCategories, selectedCategoryId, setSelectedCategoryId]);

  const handleSave = async () => {
    if (submittingRef.current || saving) return;
    if (!selectedCategoryId) {
      setSubmitError('Please select a target exam category.');
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    setSubmitError(undefined);
    try {
      if (isAuthenticated) {
        await onboardingApiService.saveMainExamCategory(selectedCategoryId);
        await onboardingApiService.saveLearningGoals({
          dailyGoalMinutes,
          onboardingCompleted: true,
        });
        await profileApiService.updatePreferences({ language });
      }
      completeOnboarding();
      router.replace((isAuthenticated ? '/C1' : '/login') as Href);
    } catch (err) {
      setSubmitError((err as ApiError).message || 'Unable to save preferences.');
    } finally {
      setSaving(false);
      submittingRef.current = false;
    }
  };

  if (loading && examCategories.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
        <LoadingState message="Loading exam categories..." />
      </View>
    );
  }

  if (error && examCategories.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
        <ErrorState title="Unable to load categories" message={error} onRetry={reload} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
      {submitError ? <FormErrorMessage message={submitError} /> : null}

      <Card>
        <SectionTitle>Primary study language</SectionTitle>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <PrimaryButton
            label={language === 'ml' ? 'മലയാളം ✓' : 'മലയാളം'}
            variant={language === 'ml' ? 'primary' : 'secondary'}
            onPress={() => setLanguage('ml')}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label={language === 'en' ? 'English ✓' : 'English'}
            variant={language === 'en' ? 'primary' : 'secondary'}
            onPress={() => setLanguage('en')}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      <Card>
        <SectionTitle>Target exam category</SectionTitle>
        {examCategories.length === 0 ? (
          <EmptyState
            title="No exam categories"
            description="No active exam categories were returned."
            actionLabel="Retry"
            onAction={reload}
          />
        ) : (
          examCategories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            const label = language === 'ml' ? (cat.name_ml || cat.name_en) : cat.name_en;
            return (
              <Pressable
                key={cat.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  setSelectedCategoryId(cat.id);
                  setSubmitError(undefined);
                }}
                style={{
                  marginTop: 8,
                  padding: 12,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: active ? colors.cobalt : colors.border,
                  backgroundColor: active ? colors.infoBg : colors.surface,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}
              >
                <Text style={{ color: colors.text, fontSize: 12, fontWeight: active ? '800' : '500' }}>
                  {label}
                </Text>
                <Text style={{ color: colors.primary }}>{active ? '✓' : '+'}</Text>
              </Pressable>
            );
          })
        )}
      </Card>

      <Card>
        <SectionTitle>Daily study time</SectionTitle>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          {DAILY_MINUTES_OPTIONS.map((mins) => {
            const active = dailyGoalMinutes === mins;
            const label = mins >= 60 ? `${mins / 60} Hr${mins > 60 ? 's' : ''}` : `${mins}m`;
            return (
              <Pressable
                key={mins}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => setDailyGoalMinutes(mins)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderRadius: radius.md,
                  backgroundColor: active ? colors.saffron : colors.slate100,
                }}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontSize: 11, fontWeight: '800' }}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <PrimaryButton
        label={saving ? 'Saving...' : 'Complete Setup & Continue'}
        disabled={saving || !selectedCategoryId}
        onPress={handleSave}
      />
    </ScrollView>
  );
}
