import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppHeader,
  Card,
  LanguageToggle,
  PrimaryButton,
} from '../../../components/ui/AppPrimitives';
import { type TranslationKey, useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { type ApiError } from '../../../types';
import { FormErrorMessage } from '../components/FormErrorMessage';
import { authApiService } from '../services/authApiService';
import type { OtpFlowMode } from '../services/otpService';
import { validateOtpDigitsKey } from '../validation/authValidation';

const OTP_LENGTH = 6;
const EMPTY_DIGITS = ['', '', '', '', '', ''];

function sanitizeDisplayPhone(raw?: string): string {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    return `${last10.slice(0, 5)} ${last10.slice(5)}`;
  }
  return '';
}

export function OtpVerifyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string; phone?: string; otpRef?: string }>();
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();

  const flowMode: OtpFlowMode = params.mode === 'login' ? 'login' : 'register';
  const rawPhone = (params.phone ?? '').replace(/\D/g, '');
  const displayPhone = sanitizeDisplayPhone(params.phone);

  const [otpRef, setOtpRef] = useState<string>(params.otpRef ?? '');
  const [digits, setDigits] = useState<string[]>([...EMPTY_DIGITS]);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const [infoMsg, setInfoMsg] = useState<string | undefined>(undefined);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);

  const inputRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleChangeDigit = (index: number, rawValue: string) => {
    const clean = rawValue.replace(/\D/g, '');
    setErrorMsg(undefined);
    setInfoMsg(undefined);
    setVerified(false);

    // Handle paste of full/partial OTP
    if (clean.length > 1) {
      const next = [...EMPTY_DIGITS];
      for (let i = 0; i < OTP_LENGTH; i += 1) {
        next[i] = clean[i] ?? '';
      }
      setDigits(next);
      const nextFocus = Math.min(clean.length, OTP_LENGTH - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);

    if (clean && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending || verifying || !rawPhone) return;
    setResending(true);
    setErrorMsg(undefined);
    try {
      const res = await authApiService.sendOtp({
        mobile: rawPhone,
        purpose: 'login',
      });
      setOtpRef(res.otpRef);
      setCooldown(res.cooldownSeconds);
      setInfoMsg(t('auth.otpResentSuccess'));
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || t('auth.otpVerifyGenericError'));
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async () => {
    if (submittingRef.current || verifying) return;

    const incompleteKey = validateOtpDigitsKey(digits);
    if (incompleteKey) {
      setErrorMsg(t(incompleteKey));
      return;
    }

    if (!otpRef) {
      setErrorMsg(t('auth.otpVerifyGenericError'));
      return;
    }

    submittingRef.current = true;
    setVerifying(true);
    setErrorMsg(undefined);
    setInfoMsg(undefined);

    try {
      const result = await authApiService.verifyOtp({
        otpRef,
        otp: digits.join(''),
        purpose: 'login',
      });

      setVerified(true);
      setInfoMsg(t('auth.otpVerifiedSuccess'));
      if (result.mode === 'session' && result.data.user.onboarding_completed) {
        router.replace('/C1' as Href);
      } else {
        router.replace('/onboarding/main-target' as Href);
      }
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.fieldErrors?.otp?.[0] ?? apiErr.message ?? t('auth.otpVerifyGenericError'));
    } finally {
      setVerifying(false);
      submittingRef.current = false;
    }
  };

  const changeRoute = (flowMode === 'login' ? '/login' : '/register') as Href;
  const verifyLabel = verifying
    ? t('auth.otpVerifying')
    : `${flowMode === 'login' ? t('auth.otpVerifyLoginBtn') : t('auth.otpVerifyContinueBtn')} →`;

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F7F9FC' }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />

      <AppHeader
        title={t('auth.otpHeaderTitle')}
        subtitle={t('auth.otpHeaderSubtitle')}
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={{ gap: spacing.md }}>
            <View style={{ gap: 4 }}>
              <Text style={[styles.cardTitle, { color: dark ? colors.text : '#17105F' }]}>
                {t('auth.otpCardTitle')}
              </Text>
              <View style={styles.sentRow}>
                <Text style={{ color: colors.secondary, fontSize: 12 }}>
                  {t('auth.otpSentTo')}{' '}
                  <Text style={{ color: colors.text, fontWeight: '800' }}>
                    {displayPhone ? `+91 ${displayPhone}` : '—'}
                  </Text>
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 12 }}>·</Text>
                <Pressable accessibilityRole="link" onPress={() => router.replace(changeRoute)}>
                  <Text style={{ color: '#1B439B', fontSize: 12, fontWeight: '700' }}>
                    {t('auth.otpChangeContact')}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.otpGrid}>
              {digits.map((digit, index) => {
                const isFocused = focusedIndex === index;
                const borderColor = errorMsg
                  ? colors.crimson
                  : isFocused || digit
                    ? '#1B439B'
                    : dark
                      ? colors.border
                      : '#DCE3EC';

                return (
                  <TextInput
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    accessibilityLabel={`OTP digit ${index + 1}`}
                    value={digit}
                    onChangeText={(val) => handleChangeDigit(index, val)}
                    onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
                    onFocus={() => setFocusedIndex(index)}
                    keyboardType="number-pad"
                    maxLength={OTP_LENGTH}
                    textContentType="oneTimeCode"
                    autoComplete="sms-otp"
                    selectTextOnFocus
                    style={[
                      styles.otpCell,
                      {
                        borderRadius: radius.md,
                        borderColor,
                        backgroundColor: errorMsg
                          ? colors.dangerBg
                          : dark
                            ? colors.surface
                            : '#FFFFFF',
                        color: dark ? colors.text : '#17105F',
                      },
                    ]}
                  />
                );
              })}
            </View>

            <FormErrorMessage message={errorMsg} />

            {infoMsg ? (
              <View
                accessibilityRole="alert"
                style={{
                  backgroundColor: verified ? colors.successBg : '#EEF4FF',
                  borderColor: verified ? colors.successBorder : '#C7D7FE',
                  borderWidth: 1,
                  borderRadius: radius.md,
                  padding: spacing.sm,
                }}
              >
                <Text
                  style={{
                    color: verified ? colors.successText : '#1B439B',
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {infoMsg}
                </Text>
              </View>
            ) : null}

            <View style={styles.helperRow}>
              <View />

              <Pressable
                accessibilityRole="button"
                disabled={cooldown > 0 || resending || !rawPhone}
                onPress={handleResend}
              >
                <Text
                  style={{
                    color: cooldown > 0 ? colors.secondary : '#1B439B',
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {cooldown > 0 ? `${t('auth.otpResendIn')} ${cooldown}s` : t('auth.otpResend')}
                </Text>
              </Pressable>
            </View>
          </Card>
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              padding: spacing.md,
            },
          ]}
        >
          <PrimaryButton
            label={verifyLabel}
            loading={verifying}
            disabled={verifying}
            onPress={handleVerify}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  otpGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  otpCell: {
    flex: 1,
    height: 52,
    borderWidth: 2,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  footer: {
    borderTopWidth: 1,
  },
});
