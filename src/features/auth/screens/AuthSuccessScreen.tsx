import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LanguageToggle, PrimaryButton } from '../../../components/ui/AppPrimitives';
import { useReferenceData } from '../../../hooks/useReferenceData';
import { useTranslation } from '../../../i18n';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useAppTheme } from '../../../theme';

export function AuthSuccessScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { language, t } = useTranslation();
  const { districts, examinations } = useReferenceData();

  const selectedExamIds = useOnboardingStore((state) => state.selectedExamIds);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const selectedDistrictId = useOnboardingStore((state) => state.selectedDistrictId);
  const dailyGoalMinutes = useOnboardingStore((state) => state.dailyGoalMinutes);

  const primaryExam = useMemo(
    () =>
      examinations.find((e) => e.id === primaryExamId) ??
      examinations.find((e) => selectedExamIds.includes(e.id)) ??
      examinations[0],
    [examinations, primaryExamId, selectedExamIds],
  );

  const district = useMemo(
    () => districts.find((d) => d.id === selectedDistrictId),
    [districts, selectedDistrictId],
  );

  const districtDisplay = district
    ? language === 'ml'
      ? district.name_ml || district.name_en
      : district.name_en
    : t('onboarding.summaryNotSet');

  const primaryExamDisplay = primaryExam
    ? language === 'ml'
      ? primaryExam.name_ml || primaryExam.name_en
      : primaryExam.name_en
    : t('onboarding.summaryNotSet');

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.canvas : '#FFFFFF' }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />

      <View style={[styles.topBar, { paddingHorizontal: spacing.lg }]}>
        <LanguageToggle />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.checkCircle}>
          <Text style={styles.checkIcon}>✓</Text>
        </View>

        <Text style={[styles.title, { color: dark ? colors.text : '#17105F' }]}>
          {t('onboarding.setupCompleteTitle')}
        </Text>
        <Text style={[styles.welcomeLine, { color: dark ? colors.cobalt : '#109CB0' }]}>
          {t('onboarding.setupWelcomeUser')}
        </Text>
        <Text style={[styles.description, { color: colors.secondary }]}>
          {t('onboarding.setupSummaryReady')}{' '}
          <Text style={{ color: dark ? colors.text : '#17105F', fontWeight: '800' }}>
            {primaryExam?.short_name ?? primaryExamDisplay}
          </Text>
        </Text>

        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: dark ? colors.surface : '#F7F9FC',
              borderColor: dark ? colors.border : '#DCE3EC',
            },
          ]}
        >
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryKey, { color: colors.secondary }]}>
              {t('onboarding.summaryPrimaryExam')}
            </Text>
            <Text style={[styles.summaryVal, { color: dark ? colors.text : '#17105F' }]}>
              {primaryExamDisplay}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryKey, { color: colors.secondary }]}>
              {t('onboarding.summaryTargetExams')}
            </Text>
            <Text style={[styles.summaryVal, { color: dark ? colors.text : '#17105F' }]}>
              {selectedExamIds.length} {t('onboarding.summarySelectedSuffix')}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryKey, { color: colors.secondary }]}>
              {t('onboarding.summaryDistrictGoal')}
            </Text>
            <Text style={[styles.summaryVal, { color: dark ? colors.text : '#17105F' }]}>
              {districtDisplay} · {dailyGoalMinutes} {t('onboarding.summaryMinPerDay')}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryKey, { color: colors.secondary }]}>
              {t('onboarding.summaryLanguageMode')}
            </Text>
            <Text style={[styles.summaryVal, { color: '#109CB0' }]}>
              {language === 'ml' ? t('onboarding.langModeMl') : t('onboarding.langModeEn')}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            padding: spacing.lg,
          },
        ]}
      >
        <PrimaryButton
          label={`${t('onboarding.goToDashboard')} →`}
          onPress={() => router.replace('/C1' as Href)}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/onboarding/goals' as Href)}
          style={styles.editBtn}
        >
          <Text style={styles.editBtnText}>{t('onboarding.editSetup')}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 8,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  checkCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#ECFDF5',
    borderWidth: 4,
    borderColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  checkIcon: {
    color: '#059669',
    fontSize: 32,
    fontWeight: '900',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  welcomeLine: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    fontSize: 12.5,
    lineHeight: 19,
    textAlign: 'center',
  },
  summaryCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
    marginTop: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  summaryKey: {
    fontSize: 12,
  },
  summaryVal: {
    fontSize: 12,
    fontWeight: '800',
    flexShrink: 1,
    textAlign: 'right',
  },
  footer: {
    borderTopWidth: 1,
    gap: 10,
  },
  editBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  editBtnText: {
    color: '#109CB0',
    fontSize: 12.5,
    fontWeight: '700',
  },
});
