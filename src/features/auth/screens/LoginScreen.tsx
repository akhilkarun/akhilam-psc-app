import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { type TranslationKey, useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { UserIcon } from '../components/AuthIcons';
import { AuthLayout } from '../components/AuthLayout';
import { FormInput } from '../components/FormInput';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { PasswordInput } from '../components/PasswordInput';
import { TermsCheckbox } from '../components/TermsCheckbox';
import { demoGoogleAuthService } from '../services/googleAuthService';
import { demoLoginService } from '../services/loginService';
import {
  validateGoogleTermsKey,
  validateLoginFormKeys,
} from '../validation/authValidation';

const ROYAL_BLUE = '#1B439B';
const ROYAL_BLUE_PRESSED = '#133178';

type LoginErrorKeys = Partial<Record<'identifier' | 'password' | 'googleTerms', TranslationKey>>;

export function LoginScreen() {
  const router = useRouter();
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorKeys, setErrorKeys] = useState<LoginErrorKeys>({});
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'info'; key: TranslationKey } | null>(null);
  const submittingRef = useRef(false);

  const handleLogin = async () => {
    if (submittingRef.current || submitting || googleSubmitting) return;

    const fieldErrors = validateLoginFormKeys({ identifier, password, rememberMe });
    const termsError = validateGoogleTermsKey(acceptedTerms);
    setErrorKeys({ ...fieldErrors, googleTerms: termsError });
    setFeedback(null);

    if (fieldErrors.identifier || fieldErrors.password || termsError) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const result = await demoLoginService.login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      setFeedback({
        kind: result.authenticated ? 'info' : 'info',
        key: 'auth.demoLoginValidated',
      });
    } catch {
      setFeedback({
        kind: 'error',
        key: 'auth.loginGenericError',
      });
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  const handleGoogleSignIn = async () => {
    if (submittingRef.current || submitting || googleSubmitting) return;

    const termsError = validateGoogleTermsKey(acceptedTerms);
    setErrorKeys((prev) => ({ ...prev, googleTerms: termsError }));
    setFeedback(null);

    if (termsError) return;

    submittingRef.current = true;
    setGoogleSubmitting(true);
    try {
      await demoGoogleAuthService.signInWithGoogle({
        acceptedTerms,
      });
      setFeedback({
        kind: 'info',
        key: 'auth.demoGoogleNotConnected',
      });
    } catch {
      setFeedback({
        kind: 'error',
        key: 'auth.googleGenericError',
      });
    } finally {
      setGoogleSubmitting(false);
      submittingRef.current = false;
    }
  };

  const isAnySubmitting = submitting || googleSubmitting;

  return (
    <AuthLayout
      title={t('auth.welcomeTitle')}
      subtitle={t('auth.welcomeSubtitle')}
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
            {t(feedback.key)}
          </Text>
        </View>
      ) : null}

      <FormInput
        label={t('auth.usernameOrEmailLabel')}
        required
        value={identifier}
        onChangeText={(text) => {
          setIdentifier(text);
          if (errorKeys.identifier) setErrorKeys((prev) => ({ ...prev, identifier: undefined }));
        }}
        placeholder={t('auth.usernameOrEmailPlaceholder')}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        keyboardType="email-address"
        returnKeyType="next"
        leftAdornment={<UserIcon color={dark ? colors.secondary : '#5B6B84'} />}
        error={errorKeys.identifier ? t(errorKeys.identifier) : undefined}
      />

      <PasswordInput
        label={t('auth.passwordLabel')}
        required
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errorKeys.password) setErrorKeys((prev) => ({ ...prev, password: undefined }));
        }}
        placeholder={t('auth.passwordPlaceholder')}
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        error={errorKeys.password ? t(errorKeys.password) : undefined}
      />

      <View style={styles.optionsRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rememberMe }}
          accessibilityLabel={t('auth.rememberMe')}
          hitSlop={6}
          onPress={() => setRememberMe((prev) => !prev)}
          style={styles.rememberWrap}
        >
          <View
            style={[
              styles.checkbox,
              {
                borderColor: rememberMe ? ROYAL_BLUE : '#CBD5E1',
                backgroundColor: rememberMe ? ROYAL_BLUE : dark ? colors.surface : '#FFFFFF',
              },
            ]}
          >
            {rememberMe ? <Text style={styles.checkMark}>✓</Text> : null}
          </View>
          <Text style={[styles.rememberLabel, { color: dark ? colors.secondary : '#5B6B84' }]}>
            {t('auth.rememberMe')}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="link"
          hitSlop={6}
          onPress={() => router.push('/forgot-password' as Href)}
        >
          <Text style={[styles.linkText, { color: dark ? colors.cobalt : ROYAL_BLUE }]}>
            {t('auth.forgotPassword')}
          </Text>
        </Pressable>
      </View>

      <TermsCheckbox
        checked={acceptedTerms}
        onToggle={() => {
          setAcceptedTerms((prev) => !prev);
          if (errorKeys.googleTerms) setErrorKeys((prev) => ({ ...prev, googleTerms: undefined }));
        }}
        error={errorKeys.googleTerms ? t(errorKeys.googleTerms) : undefined}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('auth.loginButton')}
        accessibilityState={{ disabled: isAnySubmitting, busy: submitting }}
        disabled={isAnySubmitting}
        onPress={handleLogin}
        style={({ pressed }) => [
          styles.loginButton,
          {
            backgroundColor: pressed ? ROYAL_BLUE_PRESSED : ROYAL_BLUE,
            opacity: isAnySubmitting ? 0.6 : 1,
          },
        ]}
      >
        {submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
        <Text style={styles.loginButtonText}>
          {submitting ? t('auth.signingIn') : t('auth.loginButton')}
        </Text>
      </Pressable>

      <View style={styles.dividerRow}>
        <View style={[styles.dividerLine, { backgroundColor: dark ? colors.border : '#DCE3EF' }]} />
        <Text style={[styles.dividerText, { color: dark ? colors.secondary : '#5B6B84' }]}>
          {t('common.or')}
        </Text>
        <View style={[styles.dividerLine, { backgroundColor: dark ? colors.border : '#DCE3EF' }]} />
      </View>

      <GoogleSignInButton
        loading={googleSubmitting}
        disabled={isAnySubmitting}
        onPress={handleGoogleSignIn}
      />

      <View style={styles.footerRow}>
        <Text style={[styles.footerText, { color: dark ? colors.secondary : '#5B6B84' }]}>
          {t('auth.newToApp')}
        </Text>
        <Pressable
          accessibilityRole="link"
          hitSlop={6}
          onPress={() => router.push('/register' as Href)}
        >
          <Text style={[styles.createAccountText, { color: dark ? colors.cobalt : ROYAL_BLUE }]}>
            {t('auth.createAccount')}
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
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  rememberWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 32,
    flexShrink: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  rememberLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  loginButton: {
    minHeight: 54,
    borderRadius: 13,
    backgroundColor: ROYAL_BLUE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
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
  createAccountText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
