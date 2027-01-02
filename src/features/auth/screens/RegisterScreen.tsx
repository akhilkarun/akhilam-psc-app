import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { useAppStore } from '../../../store/appStore';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useReferenceData } from '../../../hooks/useReferenceData';
import { type TranslationKey, useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { type ApiError } from '../../../types';
import { AuthLayout } from '../components/AuthLayout';
import { DateOfBirthPicker } from '../components/DateOfBirthPicker';
import { FormErrorMessage } from '../components/FormErrorMessage';
import { FormInput } from '../components/FormInput';
import { PasswordInput } from '../components/PasswordInput';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { SelectDropdownModal, type SelectOption } from '../components/SelectDropdownModal';
import { TermsCheckbox } from '../components/TermsCheckbox';
import { resolvePostAuthRoute } from '../../onboarding/services/onboardingRouter';
import { authApiService } from '../services/authApiService';
import {
  type RegisterErrorKeys,
  type RegisterFormValues,
  normalizeEmail,
  validateRegisterFormKeys,
} from '../validation/authValidation';

const ROYAL_BLUE = '#1B439B';
const ROYAL_BLUE_PRESSED = '#133178';

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'] as const;
type GenderOption = (typeof GENDER_OPTIONS)[number];

const GENDER_KEYS: Record<GenderOption, TranslationKey> = {
  Male: 'genders.male',
  Female: 'genders.female',
  Other: 'genders.other',
  'Prefer not to say': 'genders.preferNotToSay',
};

const INITIAL_VALUES: RegisterFormValues = {
  fullName: '',
  stateId: '',
  districtId: '',
  qualification: '',
  customQualification: '',
  dateOfBirth: '',
  gender: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptedTerms: false,
};

export function RegisterScreen() {
  const router = useRouter();
  const { dark, colors } = useAppTheme();
  const { language, t } = useTranslation();
  const { states, districts, qualifications } = useReferenceData();

  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
  const [errorKeys, setErrorKeys] = useState<RegisterErrorKeys>({});
  const [serverFieldErrors, setServerFieldErrors] = useState<Partial<Record<keyof RegisterFormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'info'; message: string } | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!values.stateId && states.length > 0) {
      const kerala =
        states.find((s) => s.code?.toUpperCase() === 'KL') ??
        states.find((s) => s.name_en.toLowerCase().includes('kerala')) ??
        states[0];
      if (kerala) {
        setValues((prev) => ({ ...prev, stateId: kerala.id }));
      }
    }
  }, [states, values.stateId]);

  const stateOptions = useMemo<readonly SelectOption[]>(
    () =>
      states.map((s) => ({
        value: s.id,
        label: language === 'ml' ? (s.name_ml || s.name_en) : s.name_en,
        subtitle: language === 'ml' ? s.name_en : (s.name_ml ?? undefined),
      })),
    [states, language],
  );

  const filteredDistricts = useMemo(
    () =>
      values.stateId
        ? districts.filter((d) => !d.state_id || d.state_id === values.stateId)
        : districts,
    [districts, values.stateId],
  );

  const districtOptions = useMemo<readonly SelectOption[]>(
    () =>
      filteredDistricts.map((d) => ({
        value: d.id,
        label: language === 'ml' ? (d.name_ml || d.name_en) : d.name_en,
        subtitle: language === 'ml' ? d.name_en : (d.name_ml ?? undefined),
      })),
    [filteredDistricts, language],
  );

  const qualificationOptions = useMemo<readonly SelectOption[]>(
    () =>
      qualifications.map((q) => ({
        value: q.id,
        label: language === 'ml' ? (q.name_ml || q.name_en) : q.name_en,
        subtitle: language === 'ml' ? q.name_en : (q.name_ml ?? undefined),
      })),
    [qualifications, language],
  );

  const updateField = <K extends keyof RegisterFormValues>(key: K, value: RegisterFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errorKeys[key]) {
      setErrorKeys((prev) => ({ ...prev, [key]: undefined }));
    }
    if (serverFieldErrors[key]) {
      setServerFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async () => {
    if (submittingRef.current || submitting) return;

    const validationErrors = validateRegisterFormKeys(values);
    setErrorKeys(validationErrors);
    setServerFieldErrors({});
    setFeedback(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const selectedQualification = qualifications.find((q) => q.id === values.qualification);
      const resolvedQualification =
        values.qualification === 'Other' || values.qualification === 'other'
          ? values.customQualification.trim()
          : (selectedQualification?.name_en ?? values.qualification);
      const resolvedStateId = values.stateId || states[0]?.id;

      await authApiService.register({
        fullName: values.fullName.trim(),
        stateId: resolvedStateId ?? undefined,
        districtId: values.districtId,
        qualification: resolvedQualification,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        email: normalizeEmail(values.email),
        password: values.password,
        confirmPassword: values.confirmPassword,
        acceptedTerms: values.acceptedTerms,
      });

      useOnboardingStore.getState().resetOnboarding();
      useAppStore.getState().setOnboardingComplete(false);
      setValues((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      const nextRoute = await resolvePostAuthRoute();
      router.replace(nextRoute);
    } catch (err) {
      const apiErr = err as ApiError;
      const fe = apiErr.fieldErrors ?? {};
      setServerFieldErrors({
        fullName: fe.name?.[0],
        stateId: fe.state_id?.[0],
        districtId: fe.district_id?.[0],
        qualification: fe.qualification?.[0],
        dateOfBirth: fe.date_of_birth?.[0],
        gender: fe.gender?.[0],
        email: fe.email?.[0],
        password: fe.password?.[0],
        acceptedTerms: fe.terms_accepted?.[0],
      });
      setFeedback({
        kind: 'error',
        message: apiErr.message || t('auth.registerGenericError'),
      });
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  return (
    <AuthLayout
      showBack
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
    >
      {feedback ? (
        <View
          accessibilityRole="alert"
          style={[
            styles.feedbackBox,
            {
              backgroundColor: feedback.kind === 'error' ? colors.dangerBg : colors.primarySoft,
              borderColor: feedback.kind === 'error' ? colors.crimson : '#C7D7FE',
            },
          ]}
        >
          <Text
            style={[
              styles.feedbackText,
              { color: feedback.kind === 'error' ? colors.crimson : ROYAL_BLUE },
            ]}
          >
            {feedback.message}
          </Text>
        </View>
      ) : null}

      {/* A. Full Name */}
      <FormInput
        label={t('auth.fullNameLabel')}
        required
        value={values.fullName}
        onChangeText={(text) => updateField('fullName', text)}
        placeholder={t('auth.fullNamePlaceholder')}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={100}
        error={serverFieldErrors.fullName ?? (errorKeys.fullName ? t(errorKeys.fullName) : undefined)}
      />

      {/* B. State */}
      <SelectDropdownModal
        label={t('auth.stateLabel')}
        required
        placeholder={t('auth.statePlaceholder')}
        options={stateOptions}
        selectedValue={values.stateId}
        onSelect={(val) => {
          setValues((prev) => {
            const currentDistrict = districts.find((d) => d.id === prev.districtId);
            const keepDistrict = currentDistrict && currentDistrict.state_id === val;
            return {
              ...prev,
              stateId: val,
              districtId: keepDistrict ? prev.districtId : '',
            };
          });
          setErrorKeys((prev) => ({ ...prev, stateId: undefined, districtId: undefined }));
          setServerFieldErrors((prev) => ({ ...prev, stateId: undefined, districtId: undefined }));
        }}
        searchable
        searchPlaceholder={t('auth.stateSearchPlaceholder')}
        error={serverFieldErrors.stateId ?? (errorKeys.stateId ? t(errorKeys.stateId) : undefined)}
      />

      {/* B2. Home District */}
      <SelectDropdownModal
        label={t('auth.districtLabel')}
        required
        placeholder={t('auth.districtPlaceholder')}
        options={districtOptions}
        selectedValue={values.districtId}
        onSelect={(val) => updateField('districtId', val)}
        searchable
        searchPlaceholder={t('auth.districtSearchPlaceholder')}
        error={serverFieldErrors.districtId ?? (errorKeys.districtId ? t(errorKeys.districtId) : undefined)}
      />

      {/* C. Highest Qualification */}
      <SelectDropdownModal
        label={t('auth.qualificationLabel')}
        required
        placeholder={t('auth.qualificationPlaceholder')}
        options={qualificationOptions}
        selectedValue={values.qualification}
        onSelect={(val) => {
          updateField('qualification', val);
          if (val !== 'Other') {
            updateField('customQualification', '');
          }
        }}
        error={serverFieldErrors.qualification ?? (errorKeys.qualification ? t(errorKeys.qualification) : undefined)}
      />

      {values.qualification === 'Other' ? (
        <FormInput
          label={t('auth.customQualificationLabel')}
          required
          value={values.customQualification}
          onChangeText={(text) => updateField('customQualification', text)}
          placeholder={t('auth.customQualificationPlaceholder')}
          maxLength={80}
          error={errorKeys.customQualification ? t(errorKeys.customQualification) : undefined}
        />
      ) : null}

      {/* D. Date of Birth */}
      <DateOfBirthPicker
        label={t('auth.dobLabel')}
        required
        value={values.dateOfBirth}
        onChange={(isoDate) => updateField('dateOfBirth', isoDate)}
        error={serverFieldErrors.dateOfBirth ?? (errorKeys.dateOfBirth ? t(errorKeys.dateOfBirth) : undefined)}
      />

      {/* E. Gender */}
      <View style={styles.genderSection}>
        <Text style={[styles.genderLabel, { color: dark ? colors.text : '#102A6B' }]}>
          {t('auth.genderLabel')} <Text style={{ color: colors.crimson }}>*</Text>
        </Text>
        <View style={styles.genderGrid}>
          {GENDER_OPTIONS.map((option) => {
            const selected = values.gender === option;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => updateField('gender', option)}
                style={[
                  styles.genderChip,
                  {
                    borderWidth: selected ? 1.5 : 1,
                    borderColor: selected ? ROYAL_BLUE : dark ? colors.border : '#DCE3EF',
                    backgroundColor: selected ? colors.primarySoft : colors.surfaceSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.genderChipText,
                    { color: selected ? ROYAL_BLUE : dark ? colors.text : '#102A6B' },
                  ]}
                >
                  {t(GENDER_KEYS[option])}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <FormErrorMessage message={serverFieldErrors.gender ?? (errorKeys.gender ? t(errorKeys.gender) : undefined)} />
      </View>

      {/* F. Email */}
      <FormInput
        label={t('auth.emailLabel')}
        required
        value={values.email}
        onChangeText={(text) => updateField('email', text)}
        placeholder={t('auth.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        error={serverFieldErrors.email ?? (errorKeys.email ? t(errorKeys.email) : undefined)}
      />

      {/* G. Password */}
      <PasswordInput
        label={t('auth.passwordLabel')}
        required
        value={values.password}
        onChangeText={(text) => updateField('password', text)}
        placeholder={t('auth.registerPasswordPlaceholder')}
        autoComplete="new-password"
        textContentType="newPassword"
        error={serverFieldErrors.password ?? (errorKeys.password ? t(errorKeys.password) : undefined)}
      />

      <PasswordStrengthMeter password={values.password} />

      {/* H. Confirm Password */}
      <PasswordInput
        label={t('auth.confirmPasswordLabel')}
        required
        value={values.confirmPassword}
        onChangeText={(text) => updateField('confirmPassword', text)}
        placeholder={t('auth.confirmPasswordPlaceholder')}
        autoComplete="new-password"
        textContentType="newPassword"
        error={errorKeys.confirmPassword ? t(errorKeys.confirmPassword) : undefined}
      />

      {/* I. Terms and Conditions */}
      <TermsCheckbox
        checked={values.acceptedTerms}
        onToggle={() => updateField('acceptedTerms', !values.acceptedTerms)}
        error={serverFieldErrors.acceptedTerms ?? (errorKeys.acceptedTerms ? t(errorKeys.acceptedTerms) : undefined)}
      />

      {/* J. Registration submission */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('auth.createAccount')}
        accessibilityState={{ disabled: submitting, busy: submitting }}
        disabled={submitting}
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          {
            backgroundColor: pressed ? ROYAL_BLUE_PRESSED : ROYAL_BLUE,
            opacity: submitting ? 0.6 : 1,
          },
        ]}
      >
        {submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
        <Text style={styles.submitButtonText}>
          {submitting ? t('auth.creatingAccount') : t('auth.createAccount')}
        </Text>
      </Pressable>

      <View style={styles.footerRow}>
        <Text style={[styles.footerText, { color: dark ? colors.secondary : '#5B6B84' }]}>
          {t('auth.alreadyHaveAccount')}
        </Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/login' as Href)}>
          <Text style={[styles.footerLink, { color: dark ? colors.cobalt : ROYAL_BLUE }]}>
            {t('auth.loginButton')}
          </Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  feedbackBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  feedbackText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  genderSection: {
    marginBottom: 16,
  },
  genderLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 7,
  },
  genderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genderChip: {
    minHeight: 42,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    justifyContent: 'center',
  },
  genderChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  submitButton: {
    minHeight: 54,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
  },
  footerText: {
    fontSize: 13,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '700',
  },
});
