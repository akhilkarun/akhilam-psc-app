import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { FormErrorMessage } from '../auth/components/FormErrorMessage';
import { onboardingApiService } from '../onboarding/services/onboardingApiService';
import { profileApiService } from './services/profileApiService';

const MINUTE_OPTIONS = [30, 45, 60, 90, 120] as const;
const WEEKLY_MOCK_OPTIONS = [1, 2, 3, 5, 7] as const;

export function ProfileGoalsScreen() {
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const { examinations } = useReferenceData();

  const selectedExamIds = useOnboardingStore((state) => state.selectedExamIds);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const dailyGoalMinutes = useOnboardingStore((state) => state.dailyGoalMinutes);
  const setExamSelection = useOnboardingStore((state) => state.setExamSelection);
  const setDailyGoalMinutes = useOnboardingStore((state) => state.setDailyGoalMinutes);

  const [minutes, setMinutes] = useState<number>(dailyGoalMinutes || 60);
  const [weeklyMocks, setWeeklyMocks] = useState<number>(2);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const [successMsg, setSuccessMsg] = useState<string | undefined>(undefined);
  const busyRef = useRef(false);

  const enrolledExams = useMemo(
    () => examinations.filter((e) => selectedExamIds.includes(e.id)),
    [examinations, selectedExamIds],
  );

  const handleSetPrimary = async (examId: string) => {
    if (busyRef.current || saving || primaryExamId === examId) return;
    setErrorMsg(undefined);
    setSuccessMsg(undefined);
    const prevPrimary = primaryExamId;
    setExamSelection(selectedExamIds, examId);
    busyRef.current = true;
    setSaving(true);
    try {
      await onboardingApiService.syncExamTargets({ examIds: selectedExamIds, primaryExamId: examId });
      setSuccessMsg('Primary exam updated.');
    } catch (err) {
      setExamSelection(selectedExamIds, prevPrimary);
      setErrorMsg((err as ApiError).message ?? 'Unable to update primary exam.');
    } finally {
      setSaving(false);
      busyRef.current = false;
    }
  };

  const handleSaveGoals = async () => {
    if (busyRef.current || saving) return;
    busyRef.current = true;
    setSaving(true);
    setErrorMsg(undefined);
    setSuccessMsg(undefined);
    try {
      await profileApiService.updateLearningGoals({
        daily_minutes: minutes,
        weekly_mock_target: weeklyMocks,
      });
      setDailyGoalMinutes(minutes);
      setSuccessMsg('Study goals updated successfully.');
    } catch (err) {
      setErrorMsg((err as ApiError).message ?? 'Unable to save study goals.');
    } finally {
      setSaving(false);
      busyRef.current = false;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Target Exams & Daily Goals"
        subtitle={language === 'ml' ? 'പരീക്ഷാ ലക്ഷ്യങ്ങൾ' : 'Focus & Study Targets'}
        showBack
        right={<LanguageToggle />}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
        {errorMsg ? <FormErrorMessage message={errorMsg} /> : null}
        {successMsg ? (
          <Card style={{ backgroundColor: colors.successBg, borderColor: colors.successBorder }}>
            <Text style={{ color: colors.successText, fontSize: 12, fontWeight: '700' }}>{successMsg}</Text>
          </Card>
        ) : null}

        <Card style={{ gap: 8 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>Enrolled Target Examinations</Text>
          {enrolledExams.length === 0 ? (
            <Text style={{ color: colors.secondary, fontSize: 12 }}>
              No target exams selected yet. Add exams from the Exam Categories tab.
            </Text>
          ) : (
            enrolledExams.map((exam) => {
              const isPrimary = primaryExamId === exam.id;
              const label = language === 'ml' ? exam.name_ml || exam.name_en : exam.name_en;
              return (
                <View
                  key={exam.id}
                  style={[
                    styles.examRow,
                    {
                      borderColor: isPrimary ? colors.primary : colors.border,
                      backgroundColor: isPrimary ? colors.infoBg : colors.slate100,
                    },
                  ]}
                >
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700', flex: 1 }}>{label}</Text>
                  {isPrimary ? (
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>PRIMARY</Text>
                  ) : (
                    <Pressable disabled={saving} onPress={() => void handleSetPrimary(exam.id)}>
                      <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>Make Primary</Text>
                    </Pressable>
                  )}
                </View>
              );
            })
          )}
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
            Daily Study Minutes: {minutes} mins
          </Text>
          <View style={styles.chipRow}>
            {MINUTE_OPTIONS.map((m) => {
              const active = minutes === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMinutes(m)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.saffron : colors.surface,
                      borderColor: active ? colors.saffron : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '700' }}>
                    {m}m
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800', marginTop: 6 }}>
            Weekly Mock Test Target: {weeklyMocks} mocks
          </Text>
          <View style={styles.chipRow}>
            {WEEKLY_MOCK_OPTIONS.map((w) => {
              const active = weeklyMocks === w;
              return (
                <Pressable
                  key={w}
                  onPress={() => setWeeklyMocks(w)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '700' }}>
                    {w}/wk
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <PrimaryButton label={saving ? 'Updating...' : 'Update Goals'} loading={saving} onPress={handleSaveGoals} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  examRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
});
