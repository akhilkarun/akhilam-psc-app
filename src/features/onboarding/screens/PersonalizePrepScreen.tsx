import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { type Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppHeader,
  Card,
  LanguageToggle,
  PrimaryButton,
} from '../../../components/ui/AppPrimitives';
import { useReferenceData } from '../../../hooks/useReferenceData';
import { useTranslation } from '../../../i18n';
import { useAppStore } from '../../../store/appStore';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useAppTheme } from '../../../theme';
import type { ApiError } from '../../../types';
import { FormErrorMessage } from '../../auth/components/FormErrorMessage';
import {
  SelectDropdownModal,
  type SelectOption,
} from '../../auth/components/SelectDropdownModal';
import { onboardingApiService } from '../services/onboardingApiService';

const DAILY_GOAL_OPTIONS = [30, 60, 90, 120] as const;

export function PersonalizePrepScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { language, t } = useTranslation();
  const { districts, examinations } = useReferenceData();

  const selectedExamIds = useOnboardingStore((state) => state.selectedExamIds);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const selectedDistrictId = useOnboardingStore((state) => state.selectedDistrictId);
  const dailyGoalMinutes = useOnboardingStore((state) => state.dailyGoalMinutes);
  const setSelectedDistrictId = useOnboardingStore((state) => state.setSelectedDistrictId);
  const setDailyGoalMinutes = useOnboardingStore((state) => state.setDailyGoalMinutes);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  const [districtError, setDistrictError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const submittingRef = useRef(false);

  const primaryExam = useMemo(
    () =>
      examinations.find((e) => e.id === primaryExamId) ??
      examinations.find((e) => selectedExamIds.includes(e.id)) ??
      examinations[0],
    [examinations, primaryExamId, selectedExamIds],
  );

  const districtOptions = useMemo<readonly SelectOption[]>(
    () =>
      districts.map((d) => ({
        value: d.id,
        label: language === 'ml' ? (d.name_ml || d.name_en) : d.name_en,
        subtitle: language === 'ml' ? d.name_en : (d.name_ml ?? undefined),
      })),
    [districts, language],
  );

  const handleComplete = async () => {
    if (submittingRef.current || saving) return;

    if (!selectedDistrictId.trim()) {
      setDistrictError(t('validation.districtRequired'));
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    setDistrictError(undefined);
    setSubmitError(undefined);

    try {
      await onboardingApiService.saveLearningGoals({
        districtId: selectedDistrictId,
        dailyGoalMinutes,
        primaryExamId: primaryExam?.id,
        onboardingCompleted: true,
      });
      completeOnboarding();
      router.replace('/C1' as Href);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.fieldErrors?.district_id?.[0]) {
        setDistrictError(apiErr.fieldErrors.district_id[0]);
      } else {
        setSubmitError(apiErr.message || t('onboarding.saveGoalsError'));
      }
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
        title={t('onboarding.personalizeTitle')}
        subtitle={t('onboarding.personalizeSubtitle')}
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {submitError ? <FormErrorMessage message={submitError} /> : null}

        {primaryExam ? (
          <LinearGradient colors={['#17105F', '#231987']} style={styles.bannerCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.bannerEyebrow}>★ PRIMARY TARGET</Text>
                <Text style={styles.bannerTitle}>
                  {language === 'ml' ? (primaryExam.name_ml || primaryExam.name_en) : primaryExam.name_en}
                </Text>
                <Text style={styles.bannerMeta}>
                  {primaryExam.level ? `${primaryExam.level.toUpperCase()} • ` : ''}
                  {selectedExamIds.length} target{selectedExamIds.length > 1 ? 's' : ''} total
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/onboarding/main-target' as Href)}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>Change</Text>
              </Pressable>
            </View>
          </LinearGradient>
        ) : null}

        <Card style={{ gap: spacing.sm }}>
          <SelectDropdownModal
            label={t('auth.districtLabel')}
            required
            placeholder={t('auth.districtPlaceholder')}
            options={districtOptions}
            selectedValue={selectedDistrictId}
            onSelect={(val) => {
              setSelectedDistrictId(val);
              setDistrictError(undefined);
            }}
            searchable
            searchPlaceholder={t('auth.districtSearchPlaceholder')}
            error={districtError}
          />
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Daily Study Goal
          </Text>
          <View style={styles.goalRow}>
            {DAILY_GOAL_OPTIONS.map((minutes) => {
              const selected = dailyGoalMinutes === minutes;
              return (
                <Pressable
                  key={minutes}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => setDailyGoalMinutes(minutes)}
                  style={[
                    styles.goalChip,
                    {
                      borderColor: selected ? colors.primary : colors.border,
                      backgroundColor: selected ? '#EEF4FF' : colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selected ? colors.primary : colors.text,
                      fontSize: 13,
                      fontWeight: '800',
                    }}
                  >
                    {minutes} min
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <PrimaryButton
          label={saving ? 'Saving...' : 'Complete Setup'}
          disabled={saving}
          onPress={handleComplete}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bannerCard: {
    borderRadius: 16,
    padding: 18,
    gap: 6,
  },
  bannerEyebrow: {
    color: '#93C5FD',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },
  bannerMeta: {
    color: '#FCD34D',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  goalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goalChip: {
    flex: 1,
    minWidth: '45%',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
});
