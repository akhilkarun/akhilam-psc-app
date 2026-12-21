import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { type Href, useRouter } from 'expo-router';
import { Bell, Check, Clock, Globe, Sparkles, Target } from 'lucide-react-native';
import { useReferenceData } from '../../../hooks/useReferenceData';
import { useTranslation } from '../../../i18n';
import { useAppStore } from '../../../store/appStore';
import { type PrepLevel, useOnboardingStore } from '../../../store/onboardingStore';
import { useAppTheme } from '../../../theme';
import type { ApiError } from '../../../types';
import { FormErrorMessage } from '../../auth/components/FormErrorMessage';
import {
  SelectDropdownModal,
  type SelectOption,
} from '../../auth/components/SelectDropdownModal';
import { OnboardingShell } from '../components/OnboardingShell';
import { onboardingApiService } from '../services/onboardingApiService';

const GOAL_CARDS = [
  { minutes: 15, en: '15 min', ml: '15 മിനിറ്റ്', sub: 'Quick daily sprint', pct: 20 },
  { minutes: 30, en: '30 min', ml: '30 മിനിറ്റ്', sub: 'Steady habit', pct: 35 },
  { minutes: 60, en: '1 hour', ml: '1 മണിക്കൂർ', sub: 'Balanced prep', pct: 55 },
  { minutes: 90, en: '1.5 hours', ml: '1.5 മണിക്കൂർ', sub: 'Focused aspirant', pct: 72 },
  { minutes: 120, en: '2 hours', ml: '2 മണിക്കൂർ', sub: 'Serious ranker', pct: 86 },
  { minutes: 180, en: '3+ hours', ml: '3+ മണിക്കൂർ', sub: 'Full-time prep', pct: 100 },
] as const;

const LEVEL_OPTIONS: ReadonlyArray<{
  id: Exclude<PrepLevel, ''>;
  en: string;
  ml: string;
  sub: string;
  bars: number;
}> = [
  { id: 'beginner', en: 'Just Starting Out', ml: 'തുടക്കക്കാരൻ', sub: 'New to PSC / exam pattern & syllabus', bars: 1 },
  { id: 'intermediate', en: 'Know the Basics', ml: 'അടിസ്ഥാനം അറിയാം', sub: 'Covered core subjects, need practice', bars: 2 },
  { id: 'advanced', en: 'Mock-Test Ready', ml: 'മോക്ക് ടെസ്റ്റ് തയ്യാർ', sub: 'Practicing timed papers & rank polish', bars: 3 },
  { id: 'repeater', en: 'Previous Rank-List Aspirant', ml: 'മുൻ റാങ്ക് ലിസ്റ്റ്', sub: 'Missed by narrow margin, targeting top rank', bars: 4 },
];

const DEFAULT_SUBJECTS = [
  'Kerala History',
  'Indian Polity',
  'General Science',
  'Quantitative Aptitude',
  'Malayalam',
  'English Grammar',
  'Current Affairs',
  'IT & Cyber Law',
] as const;

const NOTIF_ITEMS = [
  { key: 'daily' as const, en: 'Daily Study Reminder', ml: 'ദൈനംദിന പഠന ഓർമ്മപ്പെടുത്തൽ', sub: 'Gentle nudge to protect your daily streak' },
  { key: 'exam' as const, en: 'PSC Exam Alerts', ml: 'പി.എസ്.സി പരീക്ഷാ അറിയിപ്പുകൾ', sub: 'Notifications, hall tickets & rank lists' },
  { key: 'content' as const, en: 'New Content & PYQs', ml: 'പുതിയ ചോദ്യങ്ങളും നോട്ടുകളും', sub: 'Fresh mock papers and daily quiz sets' },
  { key: 'app' as const, en: 'App & Feature Updates', ml: 'ആപ്പ് അപ്‌ഡേറ്റുകൾ', sub: 'Important improvements and study tips' },
] as const;

const FEATURE_HIGHLIGHTS = [
  {
    en: '1,00,000+ Verified PYQs',
    ml: '1,00,000+ ചോദ്യങ്ങൾ',
    sub: 'Bilingual Malayalam & English explanations with audio support',
    colors: ['#17105F', '#251B8C'] as const,
  },
  {
    en: 'OMR Mock Tests & Ranks',
    ml: 'മോക്ക് ടെസ്റ്റുകൾ & റാങ്ക്',
    sub: 'Real exam timing, negative marking, and district rank comparison',
    colors: ['#0E7490', '#109CB0'] as const,
  },
  {
    en: 'AI Study Mentor',
    ml: 'AI സ്റ്റഡി മെന്റർ',
    sub: 'Instant doubt clearing and adaptive revision roadmaps',
    colors: ['#EA580C', '#FF8200'] as const,
  },
] as const;

export function PersonalizePrepScreen() {
  const router = useRouter();
  const { dark, colors } = useAppTheme();
  const { language, setLanguage, t } = useTranslation();
  const { districts, examinations } = useReferenceData();

  const selectedExamIds = useOnboardingStore((state) => state.selectedExamIds);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const selectedDistrictId = useOnboardingStore((state) => state.selectedDistrictId);
  const dailyGoalMinutes = useOnboardingStore((state) => state.dailyGoalMinutes);
  const prepLevel = useOnboardingStore((state) => state.prepLevel);
  const strongSubjects = useOnboardingStore((state) => state.strongSubjects);
  const weakSubjects = useOnboardingStore((state) => state.weakSubjects);
  const notifPrefs = useOnboardingStore((state) => state.notifPrefs);
  const goalsStepIndex = useOnboardingStore((state) => state.goalsStepIndex);

  const setSelectedDistrictId = useOnboardingStore((state) => state.setSelectedDistrictId);
  const setDailyGoalMinutes = useOnboardingStore((state) => state.setDailyGoalMinutes);
  const setPrepLevel = useOnboardingStore((state) => state.setPrepLevel);
  const toggleSubjectFocus = useOnboardingStore((state) => state.toggleSubjectFocus);
  const toggleNotifPref = useOnboardingStore((state) => state.toggleNotifPref);
  const setGoalsStepIndex = useOnboardingStore((state) => state.setGoalsStepIndex);
  const markStepCompleted = useOnboardingStore((state) => state.markStepCompleted);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  const [featureIndex, setFeatureIndex] = useState(0);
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
        label: language === 'ml' ? d.name_ml || d.name_en : d.name_en,
        subtitle: language === 'ml' ? d.name_en : (d.name_ml ?? undefined),
      })),
    [districts, language],
  );

  // Sub-steps inside /onboarding/goals map to Steps 3..9 + Done (0..7)
  const clampedIdx = Math.max(0, Math.min(7, goalsStepIndex));
  const globalStep = Math.min(9, 3 + clampedIdx);
  const isFinalStep = clampedIdx === 7;

  const stepMeta = useMemo(() => {
    const ml = language === 'ml';
    switch (clampedIdx) {
      case 0:
        return {
          kicker: ml ? 'ഘട്ടം 3 · ഭാഷ' : 'Step 3 · Language',
          title: ml ? 'ഇഷ്ട ഭാഷ' : 'Preferred language',
          subtitle: ml ? 'ആപ്പിനും പഠന ഉള്ളടക്കത്തിനും.' : 'Choose the language for your app & study material.',
          skippable: false,
        };
      case 1:
        return {
          kicker: ml ? 'ഘട്ടം 4 · ദിനചര്യ' : 'Step 4 · Routine',
          title: ml ? 'ദിവസേനയുള്ള ലക്ഷ്യം' : 'Daily study goal',
          subtitle: ml ? 'ദിവസവും എത്ര സമയം കിട്ടും?' : 'Pick a realistic pace you can sustain every day.',
          skippable: false,
        };
      case 2:
        return {
          kicker: ml ? 'ഘട്ടം 5 · നില' : 'Step 5 · Level',
          title: ml ? 'തയ്യാറെടുപ്പ് നില' : 'Preparation level',
          subtitle: ml ? 'സത്യസന്ധമായി പറയൂ. പ്ലാൻ അതനുസരിച്ച്.' : 'Honest selection helps us tailor your roadmap.',
          skippable: false,
        };
      case 3:
        return {
          kicker: ml ? 'ഘട്ടം 6 · വിഷയങ്ങൾ' : 'Step 6 · Focus',
          title: ml ? 'നിങ്ങളുടെ വിഷയങ്ങൾ' : 'Your subjects',
          subtitle: ml ? 'ഒരു ടാപ്പ്: ശക്തം, രണ്ട്: മെച്ചപ്പെടുത്തണം.' : 'Tap once for Strong, twice for Needs Work.',
          skippable: true,
        };
      case 4:
        return {
          kicker: ml ? 'ഘട്ടം 7 · റോഡ്മാപ്പ്' : 'Step 7 · Roadmap',
          title: ml ? 'നിങ്ങളുടെ പഠന പദ്ധതി' : 'Your learning plan',
          subtitle: ml ? 'നിങ്ങളുടെ തിരഞ്ഞെടുപ്പുകളിൽ നിന്ന്.' : 'Generated from your selections and exam pattern.',
          skippable: false,
        };
      case 5:
        return {
          kicker: ml ? 'ഘട്ടം 8 · അറിയിപ്പുകൾ' : 'Step 8 · Alerts',
          title: ml ? 'ട്രാക്കിൽ തുടരുക' : 'Stay on track',
          subtitle: ml ? 'എന്തൊക്കെ അറിയണമെന്ന് തിരഞ്ഞെടുക്കുക.' : 'Pick the alerts that actually help you prepare.',
          skippable: true,
        };
      case 6:
        return {
          kicker: ml ? 'ഘട്ടം 9 · സവിശേഷതകൾ' : 'Step 9 · Features',
          title: ml ? 'നിങ്ങൾക്ക് ലഭിക്കുന്നത്' : 'Built for PSC success',
          subtitle: ml ? 'പഠനത്തിനുള്ള എല്ലാം ഒരിടത്ത്.' : 'Everything you need in one focused learning app.',
          skippable: true,
        };
      default:
        return {
          kicker: ml ? 'പൂർത്തിയായി' : 'Ready to Begin',
          title: ml ? 'എല്ലാം തയ്യാർ!' : 'You are all set!',
          subtitle: ml ? 'സ്ഥിരതയാണ് പ്രധാനം. വിജയം ഉറപ്പ്.' : 'Consistency beats intensity. Show up daily.',
          skippable: false,
        };
    }
  }, [clampedIdx, language]);

  const handleBack = () => {
    setSubmitError(undefined);
    setDistrictError(undefined);
    if (clampedIdx === 0) {
      router.back();
    } else {
      setGoalsStepIndex(clampedIdx - 1);
    }
  };

  const handleComplete = async () => {
    if (submittingRef.current || saving) return;

    const resolvedDistrictId = selectedDistrictId.trim() || districts[0]?.id || '';
    if (!resolvedDistrictId) {
      setDistrictError(t('validation.districtRequired'));
      setGoalsStepIndex(1);
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    setDistrictError(undefined);
    setSubmitError(undefined);

    try {
      await onboardingApiService.saveLearningGoals({
        districtId: resolvedDistrictId,
        dailyGoalMinutes,
        primaryExamId: primaryExam?.id,
        onboardingCompleted: true,
      });
      markStepCompleted('goals');
      completeOnboarding();
      setGoalsStepIndex(0);
      router.replace('/C1' as Href);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.fieldErrors?.district_id?.[0]) {
        setDistrictError(apiErr.fieldErrors.district_id[0]);
        setGoalsStepIndex(1);
      } else {
        setSubmitError(apiErr.message || t('onboarding.saveGoalsError'));
      }
    } finally {
      setSaving(false);
      submittingRef.current = false;
    }
  };

  const handleNext = () => {
    setSubmitError(undefined);
    setDistrictError(undefined);

    if (clampedIdx === 1 && !selectedDistrictId.trim() && districts.length > 0) {
      setSelectedDistrictId(districts[0].id);
    }

    if (clampedIdx === 2 && !prepLevel) {
      setSubmitError(
        language === 'ml' ? 'തുടരുന്നതിന് ഒരു നില തിരഞ്ഞെടുക്കുക.' : 'Pick your preparation level to continue.',
      );
      return;
    }

    if (isFinalStep) {
      handleComplete().catch(() => undefined);
      return;
    }

    setGoalsStepIndex(clampedIdx + 1);
  };

  const notesMins = Math.round(dailyGoalMinutes * 0.4);
  const practiceMins = Math.round(dailyGoalMinutes * 0.4);
  const revisionMins = dailyGoalMinutes - notesMins - practiceMins;
  const practiceQs = Math.max(10, Math.round(practiceMins / 1.5 / 5) * 5);
  const prioritySubjects = [...weakSubjects, ...DEFAULT_SUBJECTS.filter((s) => !weakSubjects.includes(s))].slice(0, 4);

  return (
    <OnboardingShell
      step={globalStep}
      totalSteps={9}
      onBack={handleBack}
      onSkip={stepMeta.skippable ? () => setGoalsStepIndex(clampedIdx + 1) : undefined}
      skipLabel={language === 'ml' ? 'ഒഴിവാക്കുക' : 'Skip'}
      kicker={stepMeta.kicker}
      title={stepMeta.title}
      subtitle={stepMeta.subtitle}
      hideHeaderCopy={isFinalStep}
      isFinalStep={isFinalStep}
      secondaryCtaLabel={clampedIdx > 0 && !isFinalStep ? (language === 'ml' ? 'മുൻപ്' : 'Back') : undefined}
      onSecondaryCtaPress={clampedIdx > 0 && !isFinalStep ? handleBack : undefined}
      ctaLabel={
        isFinalStep
          ? saving
            ? language === 'ml'
              ? 'സേവ് ചെയ്യുന്നു...'
              : 'Saving...'
            : language === 'ml'
              ? 'പഠനം തുടങ്ങാം →'
              : 'Start Preparing →'
          : language === 'ml'
            ? 'തുടരുക'
            : 'Continue'
      }
      ctaDisabled={saving}
      onCtaPress={handleNext}
    >
      {submitError ? (
        <View style={{ marginBottom: 12 }}>
          <FormErrorMessage message={submitError} />
        </View>
      ) : null}

      {/* Step 3: Language */}
      {clampedIdx === 0 ? (
        <View style={{ gap: 10 }}>
          {[
            { code: 'ml' as const, title: 'മലയാളം', sub: 'Malayalam · Default', badge: 'അ', enabled: true },
            { code: 'en' as const, title: 'English', sub: 'English · Global', badge: 'A', enabled: true },
            { code: 'hi' as const, title: 'हिन्दी', sub: 'Hindi · Coming soon', badge: 'अ', enabled: false },
          ].map((item) => {
            const active = item.enabled && language === item.code;
            return (
              <Pressable
                key={item.code}
                disabled={!item.enabled}
                onPress={() => {
                  if (item.code === 'ml' || item.code === 'en') {
                    setLanguage(item.code);
                  }
                }}
                style={[
                  styles.rowCard,
                  {
                    backgroundColor: active ? (dark ? '#1B254B' : '#EBF2FF') : dark ? colors.surface : '#FFFFFF',
                    borderColor: active ? '#17105F' : dark ? colors.border : '#E2E8F0',
                    borderWidth: active ? 2 : 1,
                    opacity: item.enabled ? 1 : 0.55,
                  },
                ]}
              >
                <LinearGradient
                  colors={item.enabled ? ['#17105F', '#109CB0'] : ['#94A3B8', '#64748B']}
                  style={styles.langBadge}
                >
                  <Text style={styles.langBadgeText}>{item.badge}</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F' }]}>{item.title}</Text>
                  <Text style={[styles.cardSub, { color: colors.secondary }]}>{item.sub}</Text>
                </View>
                {active ? (
                  <View style={styles.checkCircle}>
                    <Check size={13} color="#FFFFFF" strokeWidth={3} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
          <View style={styles.noteRow}>
            <Globe size={15} color="#109CB0" />
            <Text style={{ fontSize: 12, color: colors.secondary }}>
              {language === 'ml'
                ? 'ഉടൻ പ്രാബല്യത്തിൽ. ക്രമീകരണത്തിൽ മാറ്റാം.'
                : 'Applied immediately. Change anytime in Settings.'}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Step 4: Daily Goal + District */}
      {clampedIdx === 1 ? (
        <View style={{ gap: 14 }}>
          <View style={styles.grid}>
            {GOAL_CARDS.map((g) => {
              const active = dailyGoalMinutes === g.minutes;
              return (
                <Pressable
                  key={g.minutes}
                  onPress={() => setDailyGoalMinutes(g.minutes)}
                  style={[
                    styles.goalCard,
                    {
                      backgroundColor: active ? (dark ? '#1B254B' : '#EBF2FF') : dark ? colors.surface : '#FFFFFF',
                      borderColor: active ? '#17105F' : dark ? colors.border : '#E2E8F0',
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                >
                  <View style={[styles.ringMock, { borderColor: active ? '#17105F' : '#109CB0' }]}>
                    <Clock size={18} color={active ? '#17105F' : '#109CB0'} />
                  </View>
                  <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F', marginTop: 8 }]}>
                    {language === 'ml' ? g.ml : g.en}
                  </Text>
                  <Text style={[styles.cardSub, { color: colors.secondary }]}>{g.sub}</Text>
                </Pressable>
              );
            })}
          </View>

          {districtOptions.length > 0 ? (
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: dark ? colors.surface : '#FFFFFF',
                  borderColor: dark ? colors.border : '#E2E8F0',
                },
              ]}
            >
              <SelectDropdownModal
                label={language === 'ml' ? 'ജില്ല (റാങ്ക് താരതമ്യത്തിന്)' : 'Home District (for District Rank)'}
                placeholder="Select your district"
                selectedValue={selectedDistrictId}
                options={districtOptions}
                error={districtError}
                searchable
                onSelect={(val) => {
                  setSelectedDistrictId(val);
                  setDistrictError(undefined);
                }}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Step 5: Preparation Level */}
      {clampedIdx === 2 ? (
        <View style={{ gap: 10 }}>
          {LEVEL_OPTIONS.map((lvl) => {
            const active = prepLevel === lvl.id;
            return (
              <Pressable
                key={lvl.id}
                onPress={() => {
                  setPrepLevel(lvl.id);
                  setSubmitError(undefined);
                }}
                style={[
                  styles.rowCard,
                  {
                    backgroundColor: active ? (dark ? '#1B254B' : '#EBF2FF') : dark ? colors.surface : '#FFFFFF',
                    borderColor: active ? '#17105F' : dark ? colors.border : '#E2E8F0',
                    borderWidth: active ? 2 : 1,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F' }]}>
                    {language === 'ml' ? lvl.ml : lvl.en}
                  </Text>
                  <Text style={[styles.cardSub, { color: colors.secondary }]}>{lvl.sub}</Text>
                </View>
                <View style={styles.meterRow}>
                  {[1, 2, 3, 4].map((bar) => (
                    <View
                      key={bar}
                      style={[
                        styles.meterBar,
                        {
                          height: 6 + bar * 4,
                          backgroundColor: bar <= lvl.bars ? (active ? '#17105F' : '#109CB0') : '#CBD5E1',
                        },
                      ]}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Step 6: Focus Subjects */}
      {clampedIdx === 3 ? (
        <View style={styles.grid}>
          {DEFAULT_SUBJECTS.map((subj) => {
            const isStrong = strongSubjects.includes(subj);
            const isWeak = weakSubjects.includes(subj);
            return (
              <Pressable
                key={subj}
                onPress={() => toggleSubjectFocus(subj)}
                style={[
                  styles.subjCard,
                  {
                    backgroundColor: isStrong
                      ? dark
                        ? '#1B254B'
                        : '#EBF2FF'
                      : isWeak
                        ? dark
                          ? '#3B1F0B'
                          : '#FFF7ED'
                        : dark
                          ? colors.surface
                          : '#FFFFFF',
                    borderColor: isStrong
                      ? '#17105F'
                      : isWeak
                        ? '#FF8200'
                        : dark
                          ? colors.border
                          : '#E2E8F0',
                    borderWidth: isStrong || isWeak ? 2 : 1,
                  },
                ]}
              >
                <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F', fontSize: 14 }]}>
                  {subj}
                </Text>
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: '700',
                    color: isStrong ? '#109CB0' : isWeak ? '#C2410C' : colors.secondary,
                  }}
                >
                  {isStrong
                    ? language === 'ml'
                      ? 'ശക്തം ✓'
                      : 'Strong ✓'
                    : isWeak
                      ? language === 'ml'
                        ? 'മെച്ചപ്പെടുത്തണം'
                        : 'Needs work'
                      : language === 'ml'
                        ? 'തിരഞ്ഞെടുക്കുക'
                        : 'Tap to mark'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Step 7: Learning Plan */}
      {clampedIdx === 4 ? (
        <View style={{ gap: 16 }}>
          <LinearGradient colors={['#17105F', '#251B8C']} style={styles.heroCard}>
            <View style={styles.heroPill}>
              <Sparkles size={12} color="#FFFFFF" />
              <Text style={styles.heroPillText}>
                {language === 'ml' ? 'നിങ്ങളുടെ പഠന പദ്ധതി' : 'PERSONALIZED PLAN'}
              </Text>
            </View>
            <Text style={styles.heroTitle}>
              {primaryExam ? (language === 'ml' ? primaryExam.name_ml || primaryExam.name_en : primaryExam.name_en) : 'Target Exam Plan'}
            </Text>
            <Text style={styles.heroSub}>
              {dailyGoalMinutes >= 180 ? '3+ hours' : `${dailyGoalMinutes} min`} daily target ·{' '}
              {(prepLevel || 'beginner').toUpperCase()}
            </Text>
          </LinearGradient>

          <View style={{ gap: 8 }}>
            <Text style={[styles.sectionHeading, { color: dark ? colors.text : '#17105F' }]}>
              {language === 'ml' ? 'ദൈനംദിന വിഭജനം' : 'Daily time split'}
            </Text>
            <View style={styles.splitBar}>
              <View style={{ flex: 4, backgroundColor: '#17105F', borderRadius: 99 }} />
              <View style={{ flex: 4, backgroundColor: '#109CB0', borderRadius: 99 }} />
              <View style={{ flex: 2, backgroundColor: '#FF8200', borderRadius: 99 }} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: dark ? colors.text : '#17105F' }}>
                ● Notes {notesMins}m
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#109CB0' }}>
                ● Practice ~{practiceQs} Qs
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#FF8200' }}>
                ● Revision {revisionMins}m
              </Text>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={[styles.sectionHeading, { color: dark ? colors.text : '#17105F' }]}>
              {language === 'ml' ? 'ശ്രദ്ധിക്കേണ്ട വിഷയങ്ങൾ' : 'Priority focus subjects'}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {prioritySubjects.map((s) => (
                <View
                  key={s}
                  style={[
                    styles.focusChip,
                    { backgroundColor: weakSubjects.includes(s) ? '#FF8200' : '#109CB0' },
                  ]}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ) : null}

      {/* Step 8: Notifications */}
      {clampedIdx === 5 ? (
        <View style={{ gap: 10 }}>
          {NOTIF_ITEMS.map((item) => {
            const enabled = notifPrefs[item.key];
            return (
              <Pressable
                key={item.key}
                accessibilityRole="switch"
                accessibilityState={{ checked: enabled }}
                onPress={() => toggleNotifPref(item.key)}
                style={[
                  styles.rowCard,
                  {
                    backgroundColor: dark ? colors.surface : '#FFFFFF',
                    borderColor: enabled ? '#109CB0' : dark ? colors.border : '#E2E8F0',
                    borderWidth: enabled ? 1.5 : 1,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F', fontSize: 14.5 }]}>
                    {language === 'ml' ? item.ml : item.en}
                  </Text>
                  <Text style={[styles.cardSub, { color: colors.secondary }]}>{item.sub}</Text>
                </View>
                <View
                  style={[
                    styles.switchTrack,
                    { backgroundColor: enabled ? '#109CB0' : '#CBD5E1' },
                  ]}
                >
                  <View
                    style={[
                      styles.switchThumb,
                      { alignSelf: enabled ? 'flex-end' : 'flex-start' },
                    ]}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Step 9: Features Carousel */}
      {clampedIdx === 6 ? (
        <View style={{ gap: 14 }}>
          <LinearGradient
            colors={[...FEATURE_HIGHLIGHTS[featureIndex].colors]}
            style={styles.featureHero}
          >
            <View style={styles.featureIconBox}>
              <Sparkles size={34} color="#FFFFFF" />
            </View>
            <Text style={styles.featureTitle}>
              {language === 'ml'
                ? FEATURE_HIGHLIGHTS[featureIndex].ml
                : FEATURE_HIGHLIGHTS[featureIndex].en}
            </Text>
            <Text style={styles.featureSub}>{FEATURE_HIGHLIGHTS[featureIndex].sub}</Text>
          </LinearGradient>

          <View style={styles.dotsRow}>
            {FEATURE_HIGHLIGHTS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: i === featureIndex ? 22 : 8,
                    backgroundColor: i === featureIndex ? '#17105F' : '#CBD5E1',
                  },
                ]}
              />
            ))}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
            <Pressable
              disabled={featureIndex === 0}
              onPress={() => setFeatureIndex((i) => Math.max(0, i - 1))}
              style={[styles.pagerBtn, { opacity: featureIndex === 0 ? 0.4 : 1 }]}
            >
              <Text style={{ fontWeight: '700', color: '#17105F' }}>‹ Prev</Text>
            </Pressable>
            <Pressable
              disabled={featureIndex === FEATURE_HIGHLIGHTS.length - 1}
              onPress={() => setFeatureIndex((i) => Math.min(FEATURE_HIGHLIGHTS.length - 1, i + 1))}
              style={[styles.pagerBtnActive, { opacity: featureIndex === FEATURE_HIGHLIGHTS.length - 1 ? 0.4 : 1 }]}
            >
              <Text style={{ fontWeight: '700', color: '#FFFFFF' }}>Next ›</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Final Step: All Set Summary */}
      {isFinalStep ? (
        <View style={{ gap: 14 }}>
          <LinearGradient colors={['#17105F', '#251B8C']} style={styles.heroCard}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>
                {language === 'ml' ? '🎉 എല്ലാം തയ്യാർ' : '🎉 READY TO BEGIN'}
              </Text>
            </View>
            <Text style={[styles.heroTitle, { fontSize: 24 }]}>
              {language === 'ml' ? 'എല്ലാം തയ്യാർ!' : 'You are all set!'}
            </Text>
            <Text style={styles.heroSub}>
              {language === 'ml'
                ? 'സ്ഥിരതയാണ് പ്രധാനം. ദിവസവും പഠിക്കൂ, വിജയം ഉറപ്പ്.'
                : 'Consistency beats intensity. Show up daily and the rank list follows.'}
            </Text>
          </LinearGradient>

          <View
            style={[
              styles.rowCard,
              { backgroundColor: dark ? colors.surface : '#FFFFFF', borderColor: dark ? colors.border : '#E2E8F0' },
            ]}
          >
            <View style={[styles.summaryIcon, { backgroundColor: '#E6F7F9' }]}>
              <Target size={18} color="#109CB0" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardSub, { color: colors.secondary }]}>Target Exams</Text>
              <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F', fontSize: 14.5 }]}>
                {primaryExam
                  ? `${language === 'ml' ? primaryExam.name_ml || primaryExam.name_en : primaryExam.name_en} (${selectedExamIds.length})`
                  : `${selectedExamIds.length} selected`}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.rowCard,
              { backgroundColor: dark ? colors.surface : '#FFFFFF', borderColor: dark ? colors.border : '#E2E8F0' },
            ]}
          >
            <View style={[styles.summaryIcon, { backgroundColor: '#EEF2FF' }]}>
              <Globe size={18} color="#17105F" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardSub, { color: colors.secondary }]}>Language</Text>
              <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F', fontSize: 14.5 }]}>
                {language === 'ml' ? 'മലയാളം' : 'English'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.rowCard,
              { backgroundColor: dark ? colors.surface : '#FFFFFF', borderColor: dark ? colors.border : '#E2E8F0' },
            ]}
          >
            <View style={[styles.summaryIcon, { backgroundColor: '#FFF4E5' }]}>
              <Bell size={18} color="#FF8200" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardSub, { color: colors.secondary }]}>Daily Goal</Text>
              <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F', fontSize: 14.5 }]}>
                {dailyGoalMinutes >= 180 ? '3+ hrs / day' : `${dailyGoalMinutes} min / day`}
              </Text>
            </View>
          </View>
        </View>
      ) : null}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  langBadge: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langBadgeText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#17105F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  cardSub: {
    fontSize: 12,
    marginTop: 2,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  goalCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
    borderRadius: 18,
    padding: 16,
    alignItems: 'flex-start',
  },
  ringMock: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
  },
  meterRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  meterBar: {
    width: 5,
    borderRadius: 3,
  },
  subjCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
    minHeight: 84,
    borderRadius: 16,
    padding: 14,
    justifyContent: 'space-between',
  },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    gap: 8,
  },
  heroPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  heroPillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  heroSub: {
    color: '#D5E5FF',
    fontSize: 13,
    lineHeight: 19,
  },
  sectionHeading: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  splitBar: {
    flexDirection: 'row',
    height: 10,
    gap: 4,
  },
  focusChip: {
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  switchTrack: {
    width: 46,
    height: 26,
    borderRadius: 13,
    padding: 3,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  featureHero: {
    borderRadius: 24,
    padding: 28,
    minHeight: 260,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  featureIconBox: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  featureSub: {
    color: '#E2E8F0',
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  pagerBtn: {
    borderRadius: 99,
    borderWidth: 1,
    borderColor: '#DCE3EC',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  pagerBtnActive: {
    borderRadius: 99,
    backgroundColor: '#17105F',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
