import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { type TranslationKey, useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { type ApiError } from '../../../types';
import { AuthLayout } from '../components/AuthLayout';
import { FormInput } from '../components/FormInput';
import { authApiService } from '../services/authApiService';
import {
  normalizeEmail,
  validateForgotPasswordFormKey,
} from '../validation/authValidation';

const ROYAL_BLUE = '#1B439B';
const ROYAL_BLUE_PRESSED = '#133178';

export function ForgotPasswordScreen() {
  const router = useRouter();
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [emailErrorKey, setEmailErrorKey] = useState<TranslationKey | undefined>(undefined);
  const [serverEmailError, setServerEmailError] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'info'; message: string } | null>(null);
  const submittingRef = useRef(false);

  const handleSubmit = async () => {
    if (submittingRef.current || submitting) return;

    const validationErrorKey = validateForgotPasswordFormKey({ email });
    setEmailErrorKey(validationErrorKey);
    setServerEmailError(undefined);
    setFeedback(null);

    if (validationErrorKey) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const msg = await authApiService.forgotPassword(normalizeEmail(email));
      setFeedback({
        kind: 'info',
        message: msg || t('auth.forgotGenericConfirmation'),
      });
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.fieldErrors?.email?.[0]) {
        setServerEmailError(apiErr.fieldErrors.email[0]);
      }
      setFeedback({
        kind: 'error',
        message: apiErr.message || t('auth.forgotGenericError'),
      });
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  return (
    <AuthLayout
      showBack
      title={t('auth.forgotTitle')}
      subtitle={t('auth.forgotSubtitle')}
    >
      {feedback ? (
        <View
          accessibilityRole="alert"
          style={[
            styles.feedbackBox,
            {
              backgroundColor: feedback.kind === 'error' ? colors.dangerBg : '#EEF4FF',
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

      <FormInput
        label={t('auth.registeredEmailLabel')}
        required
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (emailErrorKey) setEmailErrorKey(undefined);
          if (serverEmailError) setServerEmailError(undefined);
        }}
        placeholder={t('auth.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        error={serverEmailError ?? (emailErrorKey ? t(emailErrorKey) : undefined)}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('auth.sendResetLink')}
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
          {submitting ? t('auth.sendingResetLink') : t('auth.sendResetLink')}
        </Text>
      </Pressable>

      <View style={styles.backWrap}>
        <Pressable accessibilityRole="link" hitSlop={6} onPress={() => router.push('/login' as Href)}>
          <Text style={[styles.backLink, { color: dark ? colors.cobalt : ROYAL_BLUE }]}>
            {t('auth.backToLogin')}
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
    gap: 6,
  },
  feedbackText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  apiPreviewText: {
    fontSize: 11,
    lineHeight: 16,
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
  backWrap: {
    alignItems: 'center',
    marginTop: 22,
  },
  backLink: {
    fontSize: 13,
    fontWeight: '700',
  },
});
