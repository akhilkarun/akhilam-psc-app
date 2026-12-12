import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { AppLogo, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { authApiService } from './services/authApiService';

export function MobileLoginScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const digitsOnly = phone.replace(/\D/g, '');
  const isValid = digitsOnly.length === 10 && /^[6-9]/.test(digitsOnly);

  const handleSendOtp = async () => {
    if (!isValid || submittingRef.current || submitting) return;
    submittingRef.current = true;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await authApiService.sendOtp({ mobile: digitsOnly, purpose: 'login' });
      router.push({
        pathname: '/auth/otp',
        params: { mode: 'login', phone: digitsOnly, otpRef: res.otpRef },
      } as Href);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to send OTP.');
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  const handleGuestAccess = async () => {
    if (submittingRef.current || submitting) return;
    submittingRef.current = true;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await authApiService.startGuestSession();
      router.replace(screenHref('C1'));
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to start guest session.');
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 14 }}>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <AppLogo size={68} />
        <SectionTitle style={{ fontSize: 17, marginTop: 10 }}>സ്വാഗതം • Welcome</SectionTitle>
      </View>

      <Text style={{ color: colors.secondary, fontSize: 12 }}>മൊബൈൽ നമ്പർ (Mobile Number)</Text>
      <View
        style={{
          borderWidth: 2,
          borderColor: colors.primary,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          padding: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>🇮🇳 +91</Text>
        <TextInput
          accessibilityLabel="Mobile number"
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          value={phone}
          onChangeText={setPhone}
          style={{ flex: 1, color: colors.text, fontSize: 14 }}
        />
        <Text style={{ color: isValid ? colors.emerald : colors.secondary, fontSize: 11 }}>
          {isValid ? '✓ Valid' : '10 digits'}
        </Text>
      </View>

      {errorMsg ? (
        <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{errorMsg}</Text>
      ) : null}

      <PrimaryButton
        label={submitting ? 'Sending OTP...' : 'Send 6-Digit OTP'}
        disabled={!isValid || submitting}
        onPress={handleSendOtp}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ height: 1, backgroundColor: colors.border, flex: 1 }} />
        <Text style={{ color: colors.secondary, fontSize: 10 }}>OR</Text>
        <View style={{ height: 1, backgroundColor: colors.border, flex: 1 }} />
      </View>

      <PrimaryButton
        label="Continue with Google"
        variant="secondary"
        onPress={() => router.push(screenHref('B10'))}
      />

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Forgot Password"
          variant="secondary"
          onPress={() => router.push(screenHref('B7'))}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label={submitting ? 'Starting Guest...' : 'Guest Access'}
          disabled={submitting}
          onPress={handleGuestAccess}
          style={{ flex: 1 }}
        />
      </View>

      <Pressable accessibilityRole="link" onPress={() => router.push(screenHref('B5'))}>
        <Text style={{ color: colors.cobalt, textAlign: 'center', fontWeight: '700', fontSize: 12 }}>
          New Student? Create Account →
        </Text>
      </Pressable>
    </ScrollView>
  );
}
